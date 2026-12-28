# M01 · Điện, nước và phí dịch vụ

Tìm mã H để tra ngược điểm gọi. Các kiểu dữ liệu và điều kiện là phần trích của khai báo hoặc thân hàm. Dấu … thay cho literal hoặc phần rút gọn. Khi nhiều overload cùng tên, mở dòng định nghĩa để kiểm tra. Các liên kết sâu được giới hạn theo cột, danh sách lời gọi bên dưới chứa đối số.

[Tiến độ chung](../DOCUMENTATION_PROGRESS.md) · [Tệp](../FILE_INDEX.md) · [Điểm vào HTTP](../API_DOCUMENTATION.md)


## [frontend/scripts/check-room-utilities.cjs](../../frontend/scripts/check-room-utilities.cjs)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00292 resetLedger](../../frontend/scripts/check-room-utilities.cjs#L44) | — | — | — | — | — | — |
| [H00293 ok](../../frontend/scripts/check-room-utilities.cjs#L104) | — | `data` | `CallExpression` | — | — | — |

## [frontend/src/components/RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00959 amountText](../../frontend/src/components/RoomUtilitiesPage.jsx#L66) | [H00961 UtilityRoomCard](../../frontend/src/components/RoomUtilitiesPage.jsx#L125) | `value` | `ConditionalExpression` | [H03331 money](../../frontend/src/services/room-types.js#L32) | — | `value === null &#124;&#124; value === undefined` |
| [H00960 UtilityField](../../frontend/src/components/RoomUtilitiesPage.jsx#L74) | — | `{ label, name, draft, min, max, suffix, placeholder, hint, type = …, mode = …, errors, onChange, onBlurField, onEnterKey, }` | `JSXElement` | — | — | `errorMessage` · `hint` · `suffix` · `type === 'text'` |
| [H00961 UtilityRoomCard](../../frontend/src/components/RoomUtilitiesPage.jsx#L125) | — | `{ rowKeyId, propertyId, row, draft, validation, edited, justSaved, blockedByPrior, showAllErrors, editable, preview, carried, onFieldChange, onEnt` | `MemberExpression` · `CallExpression` · `BooleanLiteral` · `LogicalExpression` · `JSXElement` | [H03343 isUtilityRowFinal](../../frontend/src/services/room-utilities.js#L80)<br>[H02808 formatFloorHeading](../../frontend/src/services/host-management.js#L236)<br>[H03367 leaseDateLabel](../../frontend/src/services/rooms.js#L59)<br>[H03349 formatMeterUsage](../../frontend/src/services/room-utilities.js#L140)<br>[H00965 renderInput](../../frontend/src/components/RoomUtilitiesPage.jsx#L225)<br>[H00964 handleChange](../../frontend/src/components/RoomUtilitiesPage.jsx#L214)<br>[H00959 amountText](../../frontend/src/components/RoomUtilitiesPage.jsx#L66) | — | `!edited` · `prev[fieldName]` · `showAllErrors` · `touchedFields[key]` · `preview` · `row.issue &#124;&#124; hasVisibleErrors` · `edited` · `isFinalRow` … |
| [H00962 markTouched](../../frontend/src/components/RoomUtilitiesPage.jsx#L158) | [E00889](../../frontend/src/components/RoomUtilitiesPage.jsx#L232) | `fieldName` | — | — | — | `prev[fieldName]` |
| [H00963 visibleErrors](../../frontend/src/components/RoomUtilitiesPage.jsx#L167) | — | — | `MemberExpression` · `CallExpression` · `BooleanLiteral` · `LogicalExpression` | — | — | `showAllErrors` · `touchedFields[key]` |
| [H00964 handleChange](../../frontend/src/components/RoomUtilitiesPage.jsx#L214) | [H00961 UtilityRoomCard](../../frontend/src/components/RoomUtilitiesPage.jsx#L125) · [E00888](../../frontend/src/components/RoomUtilitiesPage.jsx#L231) · [E00892](../../frontend/src/components/RoomUtilitiesPage.jsx#L373) | `name` · `value` | `CallExpression` | — | — | — |
| [H00965 renderInput](../../frontend/src/components/RoomUtilitiesPage.jsx#L225) | [H00961 UtilityRoomCard](../../frontend/src/components/RoomUtilitiesPage.jsx#L125) | `name, label, options = {}` | `JSXElement` | — | — | — |
| [H00966 RoomUtilitiesPage](../../frontend/src/components/RoomUtilitiesPage.jsx#L462) | — | `{ property, properties }` | `ArrowFunctionExpression` · `Identifier` · `ArrayExpression` · `CallExpression` · `BooleanLiteral` · `ObjectExpression` · `JSXElement` | [H00700 useToast](../../frontend/src/components/PortalUI.jsx#L45)<br>[H03337 utilityCurrentMonth](../../frontend/src/services/room-utilities.js#L15)<br>[H01933 useRealtime](../../frontend/src/hooks/useRealtime.js#L19)<br>[H03359 partitionUtilitySaveBatch](../../frontend/src/services/room-utilities.js#L333)<br>[H03360 summarizeUtilityStats](../../frontend/src/services/room-utilities.js#L382)<br>[H02808 formatFloorHeading](../../frontend/src/services/host-management.js#L236)<br>[H03343 isUtilityRowFinal](../../frontend/src/services/room-utilities.js#L80)<br>[H00975 guardNavigation](../../frontend/src/components/RoomUtilitiesPage.jsx#L647)<br>[H03342 utilityRowKey](../../frontend/src/services/room-utilities.js#L73)<br>[H03358 findCarriedHandover](../../frontend/src/services/room-utilities.js#L308)<br>[H03355 buildUtilityDraft](../../frontend/src/services/room-utilities.js#L231)<br>[H03356 hasRealUtilityEdit](../../frontend/src/services/room-utilities.js#L268)<br>[H03357 validateUtilityRow](../../frontend/src/services/room-utilities.js#L282)<br>[H03338 formatUtilityMonth](../../frontend/src/services/room-utilities.js#L26) … | — | `Object.keys(edits).length` · `!controller.signal.aborted` · `!hasEdits` · `floor` · `floor && formatFloorHeading(row.floor) !== floor` · `roomFilter && String(row.roomId) !== roomFilter` · `needsWork && !row.issue && isUtilityRowFinal(row)` · `q` … |
| [H00967 batch](../../frontend/src/components/RoomUtilitiesPage.jsx#L541) | — | — | `CallExpression` | — | — | — |
| [H00968 stats](../../frontend/src/components/RoomUtilitiesPage.jsx#L544) | — | — | `CallExpression` | — | — | — |
| [H00969 onBeforeUnload](../../frontend/src/components/RoomUtilitiesPage.jsx#L558) | — | `event` | — | — | — | — |
| [H00970 floors](../../frontend/src/components/RoomUtilitiesPage.jsx#L569) | — | — | `CallExpression` | — | — | — |
| [H00971 roomOptions](../../frontend/src/components/RoomUtilitiesPage.jsx#L579) | — | — | `ArrayExpression` | — | — | `floor` |
| [H00972 filteredRows](../../frontend/src/components/RoomUtilitiesPage.jsx#L591) | — | — | `CallExpression` · `BooleanLiteral` | — | — | `floor && formatFloorHeading(row.floor) !== floor` · `roomFilter && String(row.roomId) !== roomFilter` · `needsWork && !row.issue && isUtilityRowFinal(row)` · `q` · `!roomMatch && !tenantMatch` |
| [H00973 visibleRows](../../frontend/src/components/RoomUtilitiesPage.jsx#L610) | — | — | `CallExpression` | — | — | — |
| [H00974 updateFilterParam](../../frontend/src/components/RoomUtilitiesPage.jsx#L623) | [H00966 RoomUtilitiesPage](../../frontend/src/components/RoomUtilitiesPage.jsx#L462)<br>[H00983 clearLocalFilters](../../frontend/src/components/RoomUtilitiesPage.jsx#L755) · [E00899](../../frontend/src/components/RoomUtilitiesPage.jsx#L1038) · [E00900](../../frontend/src/components/RoomUtilitiesPage.jsx#L1054) · [E00903](../../frontend/src/components/RoomUtilitiesPage.jsx#L1100) | `updates` | — | — | — | `value === null &#124;&#124; value === undefined &#124;&#124; value === '' &#124;&#124; value === false` |
| [H00975 guardNavigation](../../frontend/src/components/RoomUtilitiesPage.jsx#L647) | [H00966 RoomUtilitiesPage](../../frontend/src/components/RoomUtilitiesPage.jsx#L462)<br>[H00977 handlePropertyChange](../../frontend/src/components/RoomUtilitiesPage.jsx#L679)<br>[H00978 handleMonthChange](../../frontend/src/components/RoomUtilitiesPage.jsx#L694)<br>[H00979 handleBackToRooms](../../frontend/src/components/RoomUtilitiesPage.jsx#L706) | `actionLabel` · `onProceed` | — | — | — | `!hasEdits` |
| [H00976 onConfirm](../../frontend/src/components/RoomUtilitiesPage.jsx#L661) | — | — | — | — | — | — |
| [H00977 handlePropertyChange](../../frontend/src/components/RoomUtilitiesPage.jsx#L679) | [H00966 RoomUtilitiesPage](../../frontend/src/components/RoomUtilitiesPage.jsx#L462) · [E00897](../../frontend/src/components/RoomUtilitiesPage.jsx#L1010) | `nextPropertyId` | — | [H00975 guardNavigation](../../frontend/src/components/RoomUtilitiesPage.jsx#L647) | — | `String(nextPropertyId) === String(propertyId)` |
| [H00978 handleMonthChange](../../frontend/src/components/RoomUtilitiesPage.jsx#L694) | [H00966 RoomUtilitiesPage](../../frontend/src/components/RoomUtilitiesPage.jsx#L462) · [E00898](../../frontend/src/components/RoomUtilitiesPage.jsx#L1029) | `nextMonth` | — | [H00975 guardNavigation](../../frontend/src/components/RoomUtilitiesPage.jsx#L647) | — | `!nextMonth &#124;&#124; nextMonth === month` · `floor` · `roomFilter` |
| [H00979 handleBackToRooms](../../frontend/src/components/RoomUtilitiesPage.jsx#L706) | [E00894](../../frontend/src/components/RoomUtilitiesPage.jsx#L943) · [E00908](../../frontend/src/components/RoomUtilitiesPage.jsx#L1236) | — | — | [H00975 guardNavigation](../../frontend/src/components/RoomUtilitiesPage.jsx#L647) | — | — |
| [H00980 handleNavigateTenancy](../../frontend/src/components/RoomUtilitiesPage.jsx#L717) | [E00911](../../frontend/src/components/RoomUtilitiesPage.jsx#L1271) | `href` | — | — | — | — |
| [H00981 handleDiscardEdits](../../frontend/src/components/RoomUtilitiesPage.jsx#L729) | [E00895](../../frontend/src/components/RoomUtilitiesPage.jsx#L970) · [E00914](../../frontend/src/components/RoomUtilitiesPage.jsx#L1316) | — | — | — | — | `!hasEdits &#124;&#124; pending` |
| [H00982 onConfirm](../../frontend/src/components/RoomUtilitiesPage.jsx#L739) | — | — | — | — | — | — |
| [H00983 clearLocalFilters](../../frontend/src/components/RoomUtilitiesPage.jsx#L755) | [H00986 focusFirstInvalidCard](../../frontend/src/components/RoomUtilitiesPage.jsx#L808) · [E00904](../../frontend/src/components/RoomUtilitiesPage.jsx#L1142) · [E00907](../../frontend/src/components/RoomUtilitiesPage.jsx#L1232) | — | — | [H00974 updateFilterParam](../../frontend/src/components/RoomUtilitiesPage.jsx#L623) | — | — |
| [H00984 handleFieldChange](../../frontend/src/components/RoomUtilitiesPage.jsx#L766) | [E00909](../../frontend/src/components/RoomUtilitiesPage.jsx#L1269) | `row` · `key` · `value` | — | — | — | — |
| [H00985 handleEnterKey](../../frontend/src/components/RoomUtilitiesPage.jsx#L783) | [E00910](../../frontend/src/components/RoomUtilitiesPage.jsx#L1270) | `event` | — | — | — | `event.key !== 'Enter'` · `!container` · `idx < 0` · `event.shiftKey` · `target` · `target.tagName === 'INPUT' && target.type !== 'date'` |
| [H00986 focusFirstInvalidCard](../../frontend/src/components/RoomUtilitiesPage.jsx#L808) | [H00988 saveValidBatch](../../frontend/src/components/RoomUtilitiesPage.jsx#L850) · [E00906](../../frontend/src/components/RoomUtilitiesPage.jsx#L1194) | — | — | [H03342 utilityRowKey](../../frontend/src/services/room-utilities.js#L73)<br>[H00983 clearLocalFilters](../../frontend/src/components/RoomUtilitiesPage.jsx#L755) | — | `!firstInvalid` · `isHidden` · `targetIdx >= 0` |
| [H00987 showFailure](../../frontend/src/components/RoomUtilitiesPage.jsx#L837) | [H00988 saveValidBatch](../../frontend/src/components/RoomUtilitiesPage.jsx#L850) | `message` | — | — | — | — |
| [H00988 saveValidBatch](../../frontend/src/components/RoomUtilitiesPage.jsx#L850) | [E00896](../../frontend/src/components/RoomUtilitiesPage.jsx#L980) · [E00915](../../frontend/src/components/RoomUtilitiesPage.jsx#L1323) | — | — | [H00986 focusFirstInvalidCard](../../frontend/src/components/RoomUtilitiesPage.jsx#L808)<br>[H00987 showFailure](../../frontend/src/components/RoomUtilitiesPage.jsx#L837)<br>[H03341 roomUtilitiesApi.save](../../frontend/src/services/room-utilities.js#L64)<br>[H03361 utilityPayload](../../frontend/src/services/room-utilities.js#L410)<br>[H03338 formatUtilityMonth](../../frontend/src/services/room-utilities.js#L26) | — | `requestRef.current &#124;&#124; pending &#124;&#124; !ledger?.editable` · `batch.validItems.length === 0` · `batch.invalidItems.length > 0` · `controller.signal.aborted` · `remainingInvalidCount === 0` · `remainingInvalidCount > 0` · `!controller.signal.aborted` · `requestRef.current === controller` … |
| [H00989 rowContexts](../../frontend/src/components/RoomUtilitiesPage.jsx#L912) | — | — | `CallExpression` · `ObjectExpression` | — | — | — |

## [frontend/src/components/utilities/ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01855 formatNum](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L33) | [H01856 ElectricityReadingTable](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L45) | `value` | `StringLiteral` · `CallExpression` | — | — | `value === null &#124;&#124; value === undefined &#124;&#124; value === ''` |
| [H01856 ElectricityReadingTable](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L45) | — | `{ propertyId, rows = [], edits = {}, selectedKeys, editable = true, onToggleRow, onToggleAll, onChangeReading, onBulkPaste, onOpenBaseline, footer` | `JSXElement` | [H03544 parsePastedReadings](../../frontend/src/services/utilities-v2.js#L368)<br>[H03540 meterRowKey](../../frontend/src/services/utilities-v2.js#L215)<br>[H03543 evaluateMeterRow](../../frontend/src/services/utilities-v2.js#L255)<br>[H02808 formatFloorHeading](../../frontend/src/services/host-management.js#L236)<br>[H03367 leaseDateLabel](../../frontend/src/services/rooms.js#L59)<br>[H03542 formatMeterValue](../../frontend/src/services/utilities-v2.js#L239)<br>[H01858 handlePaste](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L95)<br>[H01855 formatNum](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L33)<br>[H03331 money](../../frontend/src/services/room-types.js#L32) | — | `event.key !== 'Enter'` · `!container` · `idx < 0` · `event.shiftKey` · `next` · `!values &#124;&#124; !onBulkPaste` · `editable && (r.status === 'UNRECORDED' &#124;&#124; r.status === 'SAVED')` · `targetKeys.length > 0` … |
| [H01857 handleKeyDown](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L73) | [E02255](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L280) | `event` | — | — | — | `event.key !== 'Enter'` · `!container` · `idx < 0` · `event.shiftKey` · `next` |
| [H01858 handlePaste](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L95) | [H01856 ElectricityReadingTable](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L45) · [E02256](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L281) | `event` · `startRowIndex` | — | — | — | `!values &#124;&#124; !onBulkPaste` · `editable && (r.status === 'UNRECORDED' &#124;&#124; r.status === 'SAVED')` · `targetKeys.length > 0` |

## [frontend/src/components/utilities/UtilityFilters.jsx](../../frontend/src/components/utilities/UtilityFilters.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01859 UtilityFilters](../../frontend/src/components/utilities/UtilityFilters.jsx#L29) | — | `{ search, floor, floors = [], statusFilter, totalCount = 0, recordedCount = 0, unrecordedCount = 0, onSearchChange, onFloorChange, onStatusFilterC` | `JSXElement` | [H02808 formatFloorHeading](../../frontend/src/services/host-management.js#L236) | — | `statusFilter === 'ALL'` · `statusFilter === 'RECORDED'` · `statusFilter === 'UNRECORDED'` |

## [frontend/src/components/utilities/UtilityHistoryDrawer.jsx](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01860 UtilityHistoryDrawer](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L31) | — | `{ utilityType = …, propertyId, propertyName, roomId = null, roomNumber = null, onClose, }` | `ArrowFunctionExpression` · `JSXElement` | [H03534 utilitiesApi.electricityHistory](../../frontend/src/services/utilities-v2.js#L163)<br>[H03538 utilitiesApi.waterHistory](../../frontend/src/services/utilities-v2.js#L195)<br>[H03367 leaseDateLabel](../../frontend/src/services/rooms.js#L59)<br>[H03542 formatMeterValue](../../frontend/src/services/utilities-v2.js#L239)<br>[H03331 money](../../frontend/src/services/room-types.js#L32) | — | `isElec` · `!controller.signal.aborted` · `roomNumber` · `tab === 'readings'` · `tab === 'meters'` · `state.loading` · `state.error` · `readings.length === 0` … |

## [frontend/src/components/utilities/UtilityMeterBaselineModal.jsx](../../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01861 UtilityMeterBaselineModal](../../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx#L23) | — | `{ utilityType = …, // … &#124; … room, initialKind = …, // … &#124; … defaultDate, busy = false, onClose, onSubmit, }` | `JSXElement` | — | — | `isElec` · `room?.previousReading != null` · `initialKind === 'INITIAL'` · `kind === 'INITIAL'` · `busy` · `kind === 'REPLACEMENT'` · `kind !== 'INITIAL'` |
| [H01862 handleSubmit](../../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx#L56) | [E02271](../../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx#L101) | `event` | — | — | — | `!effectiveDate` · `!METER_SYNTAX.test(cleanNew)` · `isElec` · `kind === 'REPLACEMENT' && cleanOld && !METER_SYNTAX.test(cleanOld)` · `kind !== 'INITIAL' && !reason.trim()` · `kind === 'REPLACEMENT' && cleanOld` |

## [frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01863 UtilityNotifyReadingsModal](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L23) | — | `{ utilityType, // … &#124; … propertyId, propertyName, month, finalizedRows = [], onClose, onDone, }` | `JSXElement` | [H03542 formatMeterValue](../../frontend/src/services/utilities-v2.js#L239)<br>[H03331 money](../../frontend/src/services/room-types.js#L32) | — | `isElec` · `busy` · `!result` · `row.previousReading != null && row.currentReading != null` · `row.consumption != null` · `row.occupantCount != null` · `row.amount != null` · `item.sent` |
| [H01864 handleSend](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L48) | [E02281](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L129) | — | — | [H03539 utilitiesApi.notifyReadings](../../frontend/src/services/utilities-v2.js#L206) | — | `busy &#124;&#124; finalizedRows.length === 0` · `err` |

## [frontend/src/components/utilities/UtilityPeriodBanner.jsx](../../frontend/src/components/utilities/UtilityPeriodBanner.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01865 UtilityPeriodBanner](../../frontend/src/components/utilities/UtilityPeriodBanner.jsx#L19) | — | `{ kind = …, // … &#124; … month, properties = [], propertyId, badgeText, badgeTone = …, // … &#124; … &#124; … &#124; … onMonthChange, onPropertyChange, }` | `JSXElement` | [H03527 monthDateRangeLabel](../../frontend/src/services/utilities-v2.js#L83) | — | `isElec` · `p.status !== 'ACTIVE'` |

## [frontend/src/components/utilities/UtilityPeriodFilters.jsx](../../frontend/src/components/utilities/UtilityPeriodFilters.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01866 UtilityPeriodFilters](../../frontend/src/components/utilities/UtilityPeriodFilters.jsx#L28) | — | `{ properties = [], propertyId, month, floors = [], floor, search, statusFilter, onlyUnfinalized, onPropertyChange, onMonthChange, onFloorChange, o` | `JSXElement` | [H02808 formatFloorHeading](../../frontend/src/services/host-management.js#L236) | — | `p.status !== 'ACTIVE'` |

## [frontend/src/components/utilities/UtilitySaveFooter.jsx](../../frontend/src/components/utilities/UtilitySaveFooter.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01867 UtilitySaveFooter](../../frontend/src/components/utilities/UtilitySaveFooter.jsx#L19) | — | `{ kind = …, // … &#124; … dirtyCount = 0, validSaveCount = 0, finalizableCount = 0, invalidCount = 0, estimatedAmount = 0n, busy = false, editable = tr` | `NullLiteral` · `JSXElement` | [H03331 money](../../frontend/src/services/room-types.js#L32) | — | `!showFooter` · `isElec` · `busy` · `validSaveCount > 0` · `finalizableCount > 0` |

## [frontend/src/components/utilities/UtilityStatistics.jsx](../../frontend/src/components/utilities/UtilityStatistics.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01868 UtilityStatistics](../../frontend/src/components/utilities/UtilityStatistics.jsx#L27) | — | `{ stats, unitLabel = …, accent = …, // … &#124; … showConsumption = true, activeStatusFilter = …, onSelectStatus, }` | `JSXElement` | [H03331 money](../../frontend/src/services/room-types.js#L32) | — | `active` · `hasEstimated` · `hasFinalized` |

## [frontend/src/components/utilities/UtilityStatusBadge.jsx](../../frontend/src/components/utilities/UtilityStatusBadge.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01869 UtilityStatusBadge](../../frontend/src/components/utilities/UtilityStatusBadge.jsx#L25) | — | `{ status, handover = false, billedInBillId = null, utilityType = … }` | `JSXElement` | — | — | `status === 'FINALIZED' && handover` · `status === 'MISSING_INITIAL' && utilityType === 'ELECTRICITY'` · `status === 'MISSING_INITIAL' && utilityType === 'WATER'` |

## [frontend/src/components/utilities/UtilityTableFooter.jsx](../../frontend/src/components/utilities/UtilityTableFooter.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01870 UtilityTableFooter](../../frontend/src/components/utilities/UtilityTableFooter.jsx#L20) | — | `{ selectedCount = 0, selectedSubtotal = 0n, canSave = false, canFinalize = false, finalizeCount = 0, primaryLabel = …, finalizeLabel = …, primaryI` | `JSXElement` | [H03331 money](../../frontend/src/services/room-types.js#L32) | — | `busy` · `finalizeCount > 0` · `primaryIsFinalize` |

## [frontend/src/components/utilities/WaterCalculationMethodSelector.jsx](../../frontend/src/components/utilities/WaterCalculationMethodSelector.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01871 WaterCalculationMethodSelector](../../frontend/src/components/utilities/WaterCalculationMethodSelector.jsx#L46) | — | `{ method, waterUnitPrice, minCubicMeters = …, error, minCubicError, disabled = false, onSelectMethod, onPriceChange, onMinCubicChange, }` | `JSXElement` | — | — | `selected` · `disabled` · `method === 'METER_BASED'` |

## [frontend/src/components/utilities/WaterFixedFeeTable.jsx](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01872 WaterFixedFeeTable](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L24) | — | `{ propertyId, rows = [], selectedKeys, editable = true, onToggleRow, onToggleAll, footer = null, }` | `JSXElement` | [H03540 meterRowKey](../../frontend/src/services/utilities-v2.js#L215)<br>[H02808 formatFloorHeading](../../frontend/src/services/host-management.js#L236)<br>[H03367 leaseDateLabel](../../frontend/src/services/rooms.js#L59)<br>[H03331 money](../../frontend/src/services/room-types.js#L32) | — | `checked` · `isFinal` · `isFuture` · `row.unitPrice != null` · `isIssue` · `row.amount != null` · `row.tenantName` · `row.status === 'ISSUE'` … |

## [frontend/src/components/utilities/WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01873 formatNum](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L33) | [H01874 WaterMeterReadingTable](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L45) | `value` | `StringLiteral` · `CallExpression` | — | — | `value === null &#124;&#124; value === undefined &#124;&#124; value === ''` |
| [H01874 WaterMeterReadingTable](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L45) | — | `{ propertyId, rows = [], edits = {}, selectedKeys, editable = true, onToggleRow, onToggleAll, onChangeReading, onBulkPaste, onOpenBaseline, footer` | `JSXElement` | [H03544 parsePastedReadings](../../frontend/src/services/utilities-v2.js#L368)<br>[H03540 meterRowKey](../../frontend/src/services/utilities-v2.js#L215)<br>[H03543 evaluateMeterRow](../../frontend/src/services/utilities-v2.js#L255)<br>[H02808 formatFloorHeading](../../frontend/src/services/host-management.js#L236)<br>[H03367 leaseDateLabel](../../frontend/src/services/rooms.js#L59)<br>[H03542 formatMeterValue](../../frontend/src/services/utilities-v2.js#L239)<br>[H01876 handlePaste](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L95)<br>[H01873 formatNum](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L33)<br>[H03331 money](../../frontend/src/services/room-types.js#L32) | — | `event.key !== 'Enter'` · `!container` · `idx < 0` · `event.shiftKey` · `next` · `!values &#124;&#124; !onBulkPaste` · `editable && (r.status === 'UNRECORDED' &#124;&#124; r.status === 'SAVED')` · `targetKeys.length > 0` … |
| [H01875 handleKeyDown](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L73) | [E02312](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L277) | `event` | — | — | — | `event.key !== 'Enter'` · `!container` · `idx < 0` · `event.shiftKey` · `next` |
| [H01876 handlePaste](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L95) | [H01874 WaterMeterReadingTable](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L45) · [E02313](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L278) | `event` · `startRowIndex` | — | — | — | `!values &#124;&#124; !onBulkPaste` · `editable && (r.status === 'UNRECORDED' &#124;&#124; r.status === 'SAVED')` · `targetKeys.length > 0` |

## [frontend/src/components/utilities/WaterPerPersonTable.jsx](../../frontend/src/components/utilities/WaterPerPersonTable.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01877 WaterPerPersonTable](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L24) | — | `{ propertyId, rows = [], selectedKeys, editable = true, onToggleRow, onToggleAll, footer = null, }` | `JSXElement` | [H03540 meterRowKey](../../frontend/src/services/utilities-v2.js#L215)<br>[H02808 formatFloorHeading](../../frontend/src/services/host-management.js#L236)<br>[H03367 leaseDateLabel](../../frontend/src/services/rooms.js#L59)<br>[H03331 money](../../frontend/src/services/room-types.js#L32) | — | `checked` · `isFinal` · `isFuture` · `isIssue &#124;&#124; isFuture` · `row.unitPrice != null` · `isIssue` · `row.amount != null` · `row.tenantName` … |

## [frontend/src/pages/host/ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02097 nextMonthOf](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L47) | [H02098 ElectricityManagementPage](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L61) · [E02664](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L604) | `ym` | `CallExpression` · `TemplateLiteral` | — | — | `!/^\d{4}-\d{2}$/.test(ym &#124;&#124; '')` |
| [H02098 ElectricityManagementPage](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L61) | — | — | `ArrowFunctionExpression` · `NullLiteral` · `LogicalExpression` · `Identifier` · `CallExpression` · `BooleanLiteral` · `ObjectExpression` · `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H00700 useToast](../../frontend/src/components/PortalUI.jsx#L45)<br>[H02815 getHostWorkspaceMemory](../../frontend/src/services/host-management.js#L419)<br>[H02816 updateHostWorkspaceMemory](../../frontend/src/services/host-management.js#L433)<br>[H03545 computeMeterStats](../../frontend/src/services/utilities-v2.js#L389)<br>[H03540 meterRowKey](../../frontend/src/services/utilities-v2.js#L215)<br>[H03543 evaluateMeterRow](../../frontend/src/services/utilities-v2.js#L255)<br>[H02808 formatFloorHeading](../../frontend/src/services/host-management.js#L236)<br>[H02113 collectEntries](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L403)<br>[H02097 nextMonthOf](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L47)<br>[H02114 executeSave](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L442)<br>[H02107 handleMonthChange](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L293) | — | `!controller.signal.aborted` · `!list.length` · `activePropertyId` · `!activePropertyId` · `initialRoomId` · `match` · `stats.dirty === 0` · `floor && (row.floor &#124;&#124; '') !== floor` … |
| [H02099 activeProperty](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L131) | — | — | `NullLiteral` · `LogicalExpression` | — | — | `!list.length` |
| [H02100 stats](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L181) | — | — | `CallExpression` | — | — | — |
| [H02101 handler](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L190) | — | `event` | — | — | — | — |
| [H02102 floors](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L201) | — | — | `ArrayExpression` | — | — | — |
| [H02103 filteredRows](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L211) | — | — | `CallExpression` · `BooleanLiteral` | — | — | `floor && (row.floor &#124;&#124; '') !== floor` · `statusFilter !== 'ALL'` · `statusFilter === 'RECORDED'` · `!['SAVED', 'FINALIZED', 'DIRTY'].includes(ev.effectiveStatus)` · `statusFilter === 'NEEDS_ATTENTION'` · `!['MISSING_INITIAL', 'ISSUE'].includes(ev.effectiveStatus)` · `ev.effectiveStatus !== statusFilter` · `q` … |
| [H02104 guardUnsaved](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L242) | [H02106 handlePropertyChange](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L274)<br>[H02107 handleMonthChange](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L293) | `actionLabel` · `proceed` | — | — | — | `stats.dirty === 0` |
| [H02105 onConfirm](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L256) | — | — | — | — | — | — |
| [H02106 handlePropertyChange](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L274) | [E02666](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L621) | `nextId` | — | [H02104 guardUnsaved](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L242) | — | `String(nextId) === String(activePropertyId)` |
| [H02107 handleMonthChange](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L293) | [H02098 ElectricityManagementPage](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L61) · [E02665](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L620) · [E02689](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L780) | `nextMonth` | — | [H02104 guardUnsaved](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L242) | — | `!nextMonth &#124;&#124; nextMonth === month` · `activePropertyId` |
| [H02108 handleChangeReading](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L311) | [E02675](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L690) | `key` · `value` | `Identifier` | — | — | `String(value).trim() !== ''` |
| [H02109 handleBulkPaste](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L330) | [E02676](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L691) | `pairs` | `Identifier` | — | — | — |
| [H02110 handleToggleRow](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L356) | [E02673](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L688) | `key` | `Identifier` | — | — | `next.has(key)` |
| [H02111 handleToggleAll](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L372) | [E02674](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L689) | `keys` · `select` | `Identifier` | — | — | `select` |
| [H02112 selectedSubtotal](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L385) | — | — | `Identifier` | — | — | `!selectedKeys.has(key)` · `ev.amount != null` |
| [H02113 collectEntries](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L403) | [H02098 ElectricityManagementPage](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L61)<br>[H02114 executeSave](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L442)<br>[H02115 handleFinalizeClick](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L489) | `includeSavedUnchanged` · `preferSelected = true` | `ObjectExpression` | — | — | `['FINALIZED', 'ISSUE', 'FUTURE_LEASE', 'MISSING_INITIAL'].includes(row.status)` · `!ev.valid &#124;&#124; ev.raw === ''` · `!includeSavedUnchanged && !ev.dirty` · `preferSelected && selectedKeys.size > 0` · `selectedMatches.length > 0` |
| [H02114 executeSave](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L442) | [H02098 ElectricityManagementPage](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L61)<br>[H02116 onConfirm](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L500) · [E02679](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L705) | `finalize` | `Identifier` | [H02113 collectEntries](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L403)<br>[H03532 utilitiesApi.saveElectricity](../../frontend/src/services/utilities-v2.js#L149) | — | `saving &#124;&#124; !ledger?.editable` · `entries.length === 0` · `controller.signal.aborted` · `finalize` · `!controller.signal.aborted` · `saveAbortRef.current === controller` · `err` |
| [H02115 handleFinalizeClick](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L489) | [E02680](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L706) | — | — | [H02113 collectEntries](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L403) | — | `entries.length === 0` |
| [H02116 onConfirm](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L500) | — | — | — | [H02114 executeSave](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L442) | — | — |
| [H02117 handleSubmitBaseline](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L514) | [E02682](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L723) | `payload` | — | [H03533 utilitiesApi.recordElectricityBaseline](../../frontend/src/services/utilities-v2.js#L155) | — | `err` |

## [frontend/src/pages/host/ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02118 ElectricitySettingsPage](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L43) | — | — | `ArrowFunctionExpression` · `NullLiteral` · `LogicalExpression` · `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H00700 useToast](../../frontend/src/components/PortalUI.jsx#L45)<br>[H02815 getHostWorkspaceMemory](../../frontend/src/services/host-management.js#L419)<br>[H02816 updateHostWorkspaceMemory](../../frontend/src/services/host-management.js#L433)<br>[H03528 utilitiesPath](../../frontend/src/services/utilities-v2.js#L99)<br>[H03331 money](../../frontend/src/services/room-types.js#L32) | — | `!controller.signal.aborted` · `!list.length` · `activePropertyId` · `!activePropertyId` · `controller.signal.aborted` · `source?.electricityUnitPrice != null` · `data.legacyHint?.suggestedElectricityPrice != null` · `propsState.loading` … |
| [H02119 activeProperty](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L91) | — | — | `NullLiteral` · `LogicalExpression` | — | — | `!list.length` |
| [H02120 validate](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L149) | [H02121 handleRequestSave](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L170) | — | `BinaryExpression` | — | — | `!/^\d{1,9}$/.test(String(electricityPrice).trim())` · `!effectiveFromMonth` · `configData?.currentMonth && effectiveFromMonth < configData.currentMonth` |
| [H02121 handleRequestSave](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L170) | [E02696](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L266) | `event` | — | [H02120 validate](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L149) | — | `saving &#124;&#124; !configData?.editable` · `!validate()` |
| [H02122 executeSave](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L184) | [E02703](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L435) | — | — | [H03530 utilitiesApi.saveConfig](../../frontend/src/services/utilities-v2.js#L135)<br>[H03331 money](../../frontend/src/services/room-types.js#L32) | — | `err` |

## [frontend/src/pages/host/UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02284 UtilityConfigurationPage](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L49) | — | — | `ArrowFunctionExpression` · `NullLiteral` · `LogicalExpression` · `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H00700 useToast](../../frontend/src/components/PortalUI.jsx#L45)<br>[H02815 getHostWorkspaceMemory](../../frontend/src/services/host-management.js#L419)<br>[H02816 updateHostWorkspaceMemory](../../frontend/src/services/host-management.js#L433)<br>[H03528 utilitiesPath](../../frontend/src/services/utilities-v2.js#L99)<br>[H03331 money](../../frontend/src/services/room-types.js#L32) | — | `!controller.signal.aborted` · `!list.length` · `activePropertyId` · `!activePropertyId` · `controller.signal.aborted` · `source?.electricityUnitPrice != null` · `data.legacyHint?.suggestedElectricityPrice != null` · `source?.waterUnitPrice != null` … |
| [H02285 activeProperty](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L100) | — | — | `NullLiteral` · `LogicalExpression` | — | — | `!list.length` |
| [H02286 validate](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L164) | [H02287 handleRequestSave](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L191) | — | `BinaryExpression` | — | — | `!/^\d{1,9}$/.test(String(electricityPrice).trim())` · `!waterMethod` · `!/^\d{1,9}$/.test(String(waterPrice).trim())` · `!effectiveFromMonth` · `configData?.currentMonth && effectiveFromMonth < configData.currentMonth` |
| [H02287 handleRequestSave](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L191) | [E03014](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L330) | `event` | — | [H02286 validate](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L164) | — | `saving &#124;&#124; !configData?.editable` · `!validate()` |
| [H02288 executeSave](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L205) | [E03021](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L531) | — | — | [H03530 utilitiesApi.saveConfig](../../frontend/src/services/utilities-v2.js#L135) | — | `err` |

## [frontend/src/pages/host/WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02289 nextMonthOf](../../frontend/src/pages/host/WaterManagementPage.jsx#L51) | [H02290 WaterManagementPage](../../frontend/src/pages/host/WaterManagementPage.jsx#L65) · [E03029](../../frontend/src/pages/host/WaterManagementPage.jsx#L645) | `ym` | `CallExpression` · `TemplateLiteral` | — | — | `!/^\d{4}-\d{2}$/.test(ym &#124;&#124; '')` |
| [H02290 WaterManagementPage](../../frontend/src/pages/host/WaterManagementPage.jsx#L65) | — | — | `ArrowFunctionExpression` · `NullLiteral` · `LogicalExpression` · `Identifier` · `CallExpression` · `BooleanLiteral` · `ObjectExpression` · `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H00700 useToast](../../frontend/src/components/PortalUI.jsx#L45)<br>[H02815 getHostWorkspaceMemory](../../frontend/src/services/host-management.js#L419)<br>[H02816 updateHostWorkspaceMemory](../../frontend/src/services/host-management.js#L433)<br>[H03545 computeMeterStats](../../frontend/src/services/utilities-v2.js#L389)<br>[H03540 meterRowKey](../../frontend/src/services/utilities-v2.js#L215)<br>[H03543 evaluateMeterRow](../../frontend/src/services/utilities-v2.js#L255)<br>[H02808 formatFloorHeading](../../frontend/src/services/host-management.js#L236)<br>[H03331 money](../../frontend/src/services/room-types.js#L32)<br>[H02305 collectEntries](../../frontend/src/pages/host/WaterManagementPage.jsx#L415)<br>[H02306 executeSave](../../frontend/src/pages/host/WaterManagementPage.jsx#L457)<br>[H02289 nextMonthOf](../../frontend/src/pages/host/WaterManagementPage.jsx#L51)<br>[H02299 handleMonthChange](../../frontend/src/pages/host/WaterManagementPage.jsx#L304) | — | `!controller.signal.aborted` · `!list.length` · `activePropertyId` · `!activePropertyId` · `initialRoomId` · `match` · `stats.dirty === 0` · `row.calculationMethod === 'METER_BASED'` … |
| [H02291 activeProperty](../../frontend/src/pages/host/WaterManagementPage.jsx#L135) | — | — | `NullLiteral` · `LogicalExpression` | — | — | `!list.length` |
| [H02292 stats](../../frontend/src/pages/host/WaterManagementPage.jsx#L190) | — | — | `CallExpression` | — | — | — |
| [H02293 handler](../../frontend/src/pages/host/WaterManagementPage.jsx#L199) | — | `event` | — | — | — | — |
| [H02294 floors](../../frontend/src/pages/host/WaterManagementPage.jsx#L210) | — | — | `ArrayExpression` | — | — | — |
| [H02295 filteredRows](../../frontend/src/pages/host/WaterManagementPage.jsx#L220) | — | — | `CallExpression` · `BooleanLiteral` | — | — | `row.calculationMethod === 'METER_BASED'` · `floor && (row.floor &#124;&#124; '') !== floor` · `statusFilter !== 'ALL'` · `statusFilter === 'RECORDED'` · `!['SAVED', 'FINALIZED', 'DIRTY'].includes(effStatus)` · `statusFilter === 'NEEDS_ATTENTION'` · `!['MISSING_INITIAL', 'ISSUE'].includes(effStatus)` · `effStatus !== statusFilter` … |
| [H02296 guardUnsaved](../../frontend/src/pages/host/WaterManagementPage.jsx#L253) | [H02298 handlePropertyChange](../../frontend/src/pages/host/WaterManagementPage.jsx#L285)<br>[H02299 handleMonthChange](../../frontend/src/pages/host/WaterManagementPage.jsx#L304) | `actionLabel` · `proceed` | — | — | — | `stats.dirty === 0` |
| [H02297 onConfirm](../../frontend/src/pages/host/WaterManagementPage.jsx#L267) | — | — | — | — | — | — |
| [H02298 handlePropertyChange](../../frontend/src/pages/host/WaterManagementPage.jsx#L285) | [E03031](../../frontend/src/pages/host/WaterManagementPage.jsx#L662) | `nextId` | — | [H02296 guardUnsaved](../../frontend/src/pages/host/WaterManagementPage.jsx#L253) | — | `String(nextId) === String(activePropertyId)` |
| [H02299 handleMonthChange](../../frontend/src/pages/host/WaterManagementPage.jsx#L304) | [H02290 WaterManagementPage](../../frontend/src/pages/host/WaterManagementPage.jsx#L65) · [E03030](../../frontend/src/pages/host/WaterManagementPage.jsx#L661) · [E03051](../../frontend/src/pages/host/WaterManagementPage.jsx#L811) | `nextMonth` | — | [H02296 guardUnsaved](../../frontend/src/pages/host/WaterManagementPage.jsx#L253) | — | `!nextMonth &#124;&#124; nextMonth === month` · `activePropertyId` |
| [H02300 handleChangeReading](../../frontend/src/pages/host/WaterManagementPage.jsx#L322) | [E03040](../../frontend/src/pages/host/WaterManagementPage.jsx#L736) | `key` · `value` | `Identifier` | — | — | `String(value).trim() !== ''` |
| [H02301 handleBulkPaste](../../frontend/src/pages/host/WaterManagementPage.jsx#L338) | [E03041](../../frontend/src/pages/host/WaterManagementPage.jsx#L737) | `pairs` | `Identifier` | — | — | — |
| [H02302 handleToggleRow](../../frontend/src/pages/host/WaterManagementPage.jsx#L364) | [E03038](../../frontend/src/pages/host/WaterManagementPage.jsx#L734) | `key` | `Identifier` | — | — | `next.has(key)` |
| [H02303 handleToggleAll](../../frontend/src/pages/host/WaterManagementPage.jsx#L380) | [E03039](../../frontend/src/pages/host/WaterManagementPage.jsx#L735) | `keys` · `select` | `Identifier` | — | — | `select` |
| [H02304 selectedSubtotal](../../frontend/src/pages/host/WaterManagementPage.jsx#L393) | — | — | `Identifier` | — | — | `!selectedKeys.has(key)` · `row.calculationMethod === 'METER_BASED'` · `ev.amount != null` · `row.amount != null` |
| [H02305 collectEntries](../../frontend/src/pages/host/WaterManagementPage.jsx#L415) | [H02290 WaterManagementPage](../../frontend/src/pages/host/WaterManagementPage.jsx#L65)<br>[H02306 executeSave](../../frontend/src/pages/host/WaterManagementPage.jsx#L457)<br>[H02307 handleFinalizeClick](../../frontend/src/pages/host/WaterManagementPage.jsx#L504) | `includeSavedUnchanged` · `preferSelected = true` | `ObjectExpression` | — | — | `['FINALIZED', 'ISSUE', 'FUTURE_LEASE', 'MISSING_INITIAL'].includes(row.status)` · `row.calculationMethod === 'METER_BASED'` · `!ev.valid &#124;&#124; ev.raw === ''` · `!includeSavedUnchanged && !ev.dirty` · `includeSavedUnchanged && row.calculationMethod` · `preferSelected && selectedKeys.size > 0` |
| [H02306 executeSave](../../frontend/src/pages/host/WaterManagementPage.jsx#L457) | [H02290 WaterManagementPage](../../frontend/src/pages/host/WaterManagementPage.jsx#L65)<br>[H02308 onConfirm](../../frontend/src/pages/host/WaterManagementPage.jsx#L515) · [E03025](../../frontend/src/pages/host/WaterManagementPage.jsx#L603) | `finalize` | `Identifier` | [H02305 collectEntries](../../frontend/src/pages/host/WaterManagementPage.jsx#L415)<br>[H03536 utilitiesApi.saveWater](../../frontend/src/services/utilities-v2.js#L181) | — | `saving &#124;&#124; !ledger?.editable &#124;&#124; !ledger?.configured` · `entries.length === 0` · `controller.signal.aborted` · `finalize` · `!controller.signal.aborted` · `saveAbortRef.current === controller` · `err` |
| [H02307 handleFinalizeClick](../../frontend/src/pages/host/WaterManagementPage.jsx#L504) | [E03026](../../frontend/src/pages/host/WaterManagementPage.jsx#L604) | — | — | [H02305 collectEntries](../../frontend/src/pages/host/WaterManagementPage.jsx#L415) | — | `entries.length === 0` |
| [H02308 onConfirm](../../frontend/src/pages/host/WaterManagementPage.jsx#L515) | — | — | — | [H02306 executeSave](../../frontend/src/pages/host/WaterManagementPage.jsx#L457) | — | — |
| [H02309 handleSubmitBaseline](../../frontend/src/pages/host/WaterManagementPage.jsx#L529) | [E03044](../../frontend/src/pages/host/WaterManagementPage.jsx#L757) | `payload` | — | [H03537 utilitiesApi.recordWaterBaseline](../../frontend/src/services/utilities-v2.js#L187) | — | `err` |

## [frontend/src/pages/host/WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02310 WaterSettingsPage](../../frontend/src/pages/host/WaterSettingsPage.jsx#L44) | — | — | `ArrowFunctionExpression` · `NullLiteral` · `LogicalExpression` · `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H00700 useToast](../../frontend/src/components/PortalUI.jsx#L45)<br>[H02815 getHostWorkspaceMemory](../../frontend/src/services/host-management.js#L419)<br>[H02816 updateHostWorkspaceMemory](../../frontend/src/services/host-management.js#L433)<br>[H03528 utilitiesPath](../../frontend/src/services/utilities-v2.js#L99)<br>[H03331 money](../../frontend/src/services/room-types.js#L32) | — | `!controller.signal.aborted` · `!list.length` · `activePropertyId` · `!activePropertyId` · `controller.signal.aborted` · `source?.waterUnitPrice != null` · `source?.waterMinimumCubicMeters != null` · `propsState.loading` … |
| [H02311 activeProperty](../../frontend/src/pages/host/WaterSettingsPage.jsx#L96) | — | — | `NullLiteral` · `LogicalExpression` | — | — | `!list.length` |
| [H02312 validate](../../frontend/src/pages/host/WaterSettingsPage.jsx#L152) | [H02313 handleRequestSave](../../frontend/src/pages/host/WaterSettingsPage.jsx#L182) | — | `BinaryExpression` | — | — | `!waterMethod` · `!/^\d{1,9}$/.test(String(waterPrice).trim())` · `waterMethod === 'METER_BASED'` · `cleaned !== '' && !/^\d{1,5}(?:\.\d{1,3})?$/.test(cleaned)` · `!effectiveFromMonth` · `configData?.currentMonth && effectiveFromMonth < configData.currentMonth` |
| [H02313 handleRequestSave](../../frontend/src/pages/host/WaterSettingsPage.jsx#L182) | [E03058](../../frontend/src/pages/host/WaterSettingsPage.jsx#L285) | `event` | — | [H02312 validate](../../frontend/src/pages/host/WaterSettingsPage.jsx#L152) | — | `saving &#124;&#124; !configData?.editable` · `!validate()` |
| [H02314 executeSave](../../frontend/src/pages/host/WaterSettingsPage.jsx#L197) | [E03067](../../frontend/src/pages/host/WaterSettingsPage.jsx#L478) | — | — | [H03530 utilitiesApi.saveConfig](../../frontend/src/services/utilities-v2.js#L135) | — | `waterMethod === 'METER_BASED' && String(minCubicMeters ?? '').trim() !== ''` · `err` |

## [frontend/src/services/room-utilities.js](../../frontend/src/services/room-utilities.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03337 utilityCurrentMonth](../../frontend/src/services/room-utilities.js#L15) | [H00812 RoomBillingPage](../../frontend/src/components/RoomBillingPage.jsx#L161)<br>[H00966 RoomUtilitiesPage](../../frontend/src/components/RoomUtilitiesPage.jsx#L462) | — | `TemplateLiteral` | — | — | — |
| [H03338 formatUtilityMonth](../../frontend/src/services/room-utilities.js#L26) | [H00966 RoomUtilitiesPage](../../frontend/src/components/RoomUtilitiesPage.jsx#L462)<br>[H00988 saveValidBatch](../../frontend/src/components/RoomUtilitiesPage.jsx#L850) | `month` | `LogicalExpression` · `TemplateLiteral` | — | — | `!/^\d{4}-\d{2}$/.test(month &#124;&#124; '')` |
| [H03339 roomUtilitiesPath](../../frontend/src/services/room-utilities.js#L38) | [H00910 TenancyHistory](../../frontend/src/components/RoomTenancyPanel.jsx#L113)<br>[H00913 RoomTenancyPanel](../../frontend/src/components/RoomTenancyPanel.jsx#L237)<br>[H01228 BillingDraftDrawer](../../frontend/src/components/billing/BillingDraftDrawer.jsx#L76)<br>[H02253 HostRoomsPage](../../frontend/src/pages/host/HostRoomsPage.jsx#L1168) · [E00827](../../frontend/src/components/RoomTenancyPanel.jsx#L127) · [E00831](../../frontend/src/components/RoomTenancyPanel.jsx#L373) · [E00836](../../frontend/src/components/RoomTenancyPanel.jsx#L386) · [E01326](../../frontend/src/components/billing/BillingDraftDrawer.jsx#L477) · [E01327](../../frontend/src/components/billing/BillingDraftDrawer.jsx#L480) · [E01328](../../frontend/src/components/billing/BillingDraftDrawer.jsx#L567) · [E02939](../../frontend/src/pages/host/HostRoomsPage.jsx#L1231) | `propertyId, roomId, month, type = …` | `ConditionalExpression` | — | — | `propertyId != null && propertyId !== ''` · `roomId != null && roomId !== ''` · `month` · `type === 'water'` · `type === 'settings'` · `query` |
| [H03340 roomUtilitiesApi.list](../../frontend/src/services/room-utilities.js#L58) | — | `propertyId, month, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00348` | — |
| [H03341 roomUtilitiesApi.save](../../frontend/src/services/room-utilities.js#L64) | [H00988 saveValidBatch](../../frontend/src/components/RoomUtilitiesPage.jsx#L850) | `body, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00349` | — |
| [H03342 utilityRowKey](../../frontend/src/services/room-utilities.js#L73) | [H00966 RoomUtilitiesPage](../../frontend/src/components/RoomUtilitiesPage.jsx#L462)<br>[H00986 focusFirstInvalidCard](../../frontend/src/components/RoomUtilitiesPage.jsx#L808)<br>[H03358 findCarriedHandover](../../frontend/src/services/room-utilities.js#L308)<br>[H03359 partitionUtilitySaveBatch](../../frontend/src/services/room-utilities.js#L333) | `row` | `LogicalExpression` | — | — | — |
| [H03343 isUtilityRowFinal](../../frontend/src/services/room-utilities.js#L80) | [H00961 UtilityRoomCard](../../frontend/src/components/RoomUtilitiesPage.jsx#L125)<br>[H00966 RoomUtilitiesPage](../../frontend/src/components/RoomUtilitiesPage.jsx#L462)<br>[H03360 summarizeUtilityStats](../../frontend/src/services/room-utilities.js#L382) | `row` | `CallExpression` | — | — | — |
| [H03344 textValue](../../frontend/src/services/room-utilities.js#L89) | [H03355 buildUtilityDraft](../../frontend/src/services/room-utilities.js#L231) | `value` | `ConditionalExpression` | — | — | `value == null` |
| [H03345 previousDay](../../frontend/src/services/room-utilities.js#L96) | [H03358 findCarriedHandover](../../frontend/src/services/room-utilities.js#L308) | `date` | `CallExpression` | — | — | — |
| [H03346 utilityOccupantCount](../../frontend/src/services/room-utilities.js#L109) | [H03355 buildUtilityDraft](../../frontend/src/services/room-utilities.js#L231) | `row, readOn` | `MemberExpression` | — | — | `!row.stays &#124;&#124; !readOn` |
| [H03347 whole](../../frontend/src/services/room-utilities.js#L122) | [H03348 meterUnits](../../frontend/src/services/room-utilities.js#L129)<br>[H03352 assessUtilityDraft](../../frontend/src/services/room-utilities.js#L184)<br>[H03354 charge](../../frontend/src/services/room-utilities.js#L221) | `value` | `CallExpression` | — | — | — |
| [H03348 meterUnits](../../frontend/src/services/room-utilities.js#L129) | [H03351 delta](../../frontend/src/services/room-utilities.js#L167)<br>[H03353 meters](../../frontend/src/services/room-utilities.js#L193) | `value` | `BinaryExpression` | [H03347 whole](../../frontend/src/services/room-utilities.js#L122) | — | — |
| [H03349 formatMeterUsage](../../frontend/src/services/room-utilities.js#L140) | [H00961 UtilityRoomCard](../../frontend/src/components/RoomUtilitiesPage.jsx#L125)<br>[H03542 formatMeterValue](../../frontend/src/services/utilities-v2.js#L239) | `milliUnits` | `StringLiteral` · `TemplateLiteral` | — | — | `milliUnits === null &#124;&#124; milliUnits === undefined` · `negative` · `fracPart === 0` |
| [H03350 calculateUtilityUsage](../../frontend/src/services/room-utilities.js#L159) | [H03357 validateUtilityRow](../../frontend/src/services/room-utilities.js#L282) | `draft` | `ObjectExpression` | [H03351 delta](../../frontend/src/services/room-utilities.js#L167) | — | `draft.waterMode === 'METER'` |
| [H03351 delta](../../frontend/src/services/room-utilities.js#L167) | [H03350 calculateUtilityUsage](../../frontend/src/services/room-utilities.js#L159) | `startKey, endKey` | `NullLiteral` · `ConditionalExpression` | [H03348 meterUnits](../../frontend/src/services/room-utilities.js#L129) | — | `!meterSyntax.test(draft[startKey] ?? '') &#124;&#124; !meterSyntax.test(draft[endKey] ?? '')` · `diff < 0n` |
| [H03352 assessUtilityDraft](../../frontend/src/services/room-utilities.js#L184) | [H03357 validateUtilityRow](../../frontend/src/services/room-utilities.js#L282) | `draft` | `ObjectExpression` | [H03353 meters](../../frontend/src/services/room-utilities.js#L193)<br>[H03347 whole](../../frontend/src/services/room-utilities.js#L122)<br>[H03354 charge](../../frontend/src/services/room-utilities.js#L221) | — | `!draft.readOn` · `!rateSyntax.test(draft[key])` · `draft.waterMode === 'METER'` · `draft.waterMode === 'PER_PERSON'` · `draft.occupantCount === ''` · `!/^\d{1,3}$/.test(count) &#124;&#124; Number(count) > 200` · `errors.occupantCount` |
| [H03353 meters](../../frontend/src/services/room-utilities.js#L193) | [H03352 assessUtilityDraft](../../frontend/src/services/room-utilities.js#L184) | `start, end` | `NullLiteral` · `ConditionalExpression` | [H03348 meterUnits](../../frontend/src/services/room-utilities.js#L129) | — | `!meterSyntax.test(draft[key])` · `errors[start] &#124;&#124; errors[end]` · `delta < 0n` |
| [H03354 charge](../../frontend/src/services/room-utilities.js#L221) | [H03352 assessUtilityDraft](../../frontend/src/services/room-utilities.js#L184) | `units, key` | `ConditionalExpression` | [H03347 whole](../../frontend/src/services/room-utilities.js#L122) | — | `units === null &#124;&#124; errors[key]` |
| [H03355 buildUtilityDraft](../../frontend/src/services/room-utilities.js#L231) | [H00966 RoomUtilitiesPage](../../frontend/src/components/RoomUtilitiesPage.jsx#L462)<br>[H03356 hasRealUtilityEdit](../../frontend/src/services/room-utilities.js#L268)<br>[H03358 findCarriedHandover](../../frontend/src/services/room-utilities.js#L308)<br>[H03359 partitionUtilitySaveBatch](../../frontend/src/services/room-utilities.js#L333) | `row, changes = null, preceding = null` | `ObjectExpression` | [H03344 textValue](../../frontend/src/services/room-utilities.js#L89)<br>[H03346 utilityOccupantCount](../../frontend/src/services/room-utilities.js#L109) | — | — |
| [H03356 hasRealUtilityEdit](../../frontend/src/services/room-utilities.js#L268) | [H00966 RoomUtilitiesPage](../../frontend/src/components/RoomUtilitiesPage.jsx#L462)<br>[H03358 findCarriedHandover](../../frontend/src/services/room-utilities.js#L308)<br>[H03359 partitionUtilitySaveBatch](../../frontend/src/services/room-utilities.js#L333) | `row, changes, preceding = null` | `BooleanLiteral` · `CallExpression` | [H03355 buildUtilityDraft](../../frontend/src/services/room-utilities.js#L231) | — | `!changes &#124;&#124; Object.keys(changes).length === 0` |
| [H03357 validateUtilityRow](../../frontend/src/services/room-utilities.js#L282) | [H00966 RoomUtilitiesPage](../../frontend/src/components/RoomUtilitiesPage.jsx#L462)<br>[H03359 partitionUtilitySaveBatch](../../frontend/src/services/room-utilities.js#L333) | `row, draft` | `ObjectExpression` | [H03352 assessUtilityDraft](../../frontend/src/services/room-utilities.js#L184)<br>[H03350 calculateUtilityUsage](../../frontend/src/services/room-utilities.js#L159) | — | `!errors.readOn && row.periodStart && row.latestReadOn` · `draft.readOn < row.periodStart &#124;&#124; draft.readOn > row.latestReadOn` |
| [H03358 findCarriedHandover](../../frontend/src/services/room-utilities.js#L308) | [H00966 RoomUtilitiesPage](../../frontend/src/components/RoomUtilitiesPage.jsx#L462)<br>[H03359 partitionUtilitySaveBatch](../../frontend/src/services/room-utilities.js#L333) | `row, allRows, edits` | `ObjectExpression` | [H03345 previousDay](../../frontend/src/services/room-utilities.js#L96)<br>[H03356 hasRealUtilityEdit](../../frontend/src/services/room-utilities.js#L268)<br>[H03342 utilityRowKey](../../frontend/src/services/room-utilities.js#L73)<br>[H03355 buildUtilityDraft](../../frontend/src/services/room-utilities.js#L231) | — | `!row.periodStart &#124;&#124; !Array.isArray(allRows)` · `!prior` · `priorDraft.readOn === prior.periodEnd` |
| [H03359 partitionUtilitySaveBatch](../../frontend/src/services/room-utilities.js#L333) | [H00966 RoomUtilitiesPage](../../frontend/src/components/RoomUtilitiesPage.jsx#L462)<br>[H03360 summarizeUtilityStats](../../frontend/src/services/room-utilities.js#L382) | `rows, edits` | `ObjectExpression` | [H03342 utilityRowKey](../../frontend/src/services/room-utilities.js#L73)<br>[H03356 hasRealUtilityEdit](../../frontend/src/services/room-utilities.js#L268)<br>[H03355 buildUtilityDraft](../../frontend/src/services/room-utilities.js#L231)<br>[H03357 validateUtilityRow](../../frontend/src/services/room-utilities.js#L282)<br>[H03358 findCarriedHandover](../../frontend/src/services/room-utilities.js#L308) | — | `Array.isArray(rows)` · `!row.handover` · `!edited` |
| [H03360 summarizeUtilityStats](../../frontend/src/services/room-utilities.js#L382) | [H00966 RoomUtilitiesPage](../../frontend/src/components/RoomUtilitiesPage.jsx#L462) | `rows, edits` | `ObjectExpression` | [H03359 partitionUtilitySaveBatch](../../frontend/src/services/room-utilities.js#L333)<br>[H03343 isUtilityRowFinal](../../frontend/src/services/room-utilities.js#L80) | — | `Array.isArray(rows)` · `row.issue` · `isUtilityRowFinal(row)` |
| [H03361 utilityPayload](../../frontend/src/services/room-utilities.js#L410) | [H00988 saveValidBatch](../../frontend/src/components/RoomUtilitiesPage.jsx#L850) | `row, draft` | `ObjectExpression` | — | — | `draft.waterMode === 'METER'` · `draft.waterMode === 'PER_PERSON' && draft.occupantCount !== ''` |

## [frontend/src/services/utilities-v2.js](../../frontend/src/services/utilities-v2.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03526 waterMethodMeta](../../frontend/src/services/utilities-v2.js#L54) | [H00737 PublicPropertyDetail](../../frontend/src/components/PublicPropertyCard.jsx#L43)<br>[H00933 RoomTypeCreateModal](../../frontend/src/components/RoomTypeCreateModal.jsx#L90)<br>[H00954 RoomTypeDetailModal](../../frontend/src/components/RoomTypeDetailModal.jsx#L41)<br>[H00990 SearchPrototypeCard](../../frontend/src/components/SearchPrototypeCard.jsx#L35)<br>[H02775 toDetailPrototype](../../frontend/src/services/detail-prototype.js#L35)<br>[H03093 roomTypeWaterUnit](../../frontend/src/services/rental-contracts.js#L20)<br>[H03248 formatWaterPrice](../../frontend/src/services/room-comparison.js#L174)<br>[H03252 estimateMonthlyCost](../../frontend/src/services/room-comparison.js#L275)<br>[H03256 comparisonGroups](../../frontend/src/services/room-comparison.js#L521)<br>[H03262 extract](../../frontend/src/services/room-comparison.js#L664)<br>[H03333 editRoomType](../../frontend/src/services/room-types.js#L45)<br>[H03336 roomTypePayload](../../frontend/src/services/room-types.js#L102) | `method` | `ConditionalExpression` | — | — | `Object.hasOwn(WATER_METHOD_META, method)` |
| [H03527 monthDateRangeLabel](../../frontend/src/services/utilities-v2.js#L83) | [H01865 UtilityPeriodBanner](../../frontend/src/components/utilities/UtilityPeriodBanner.jsx#L19) | `month` | `StringLiteral` · `TemplateLiteral` | — | — | `!/^\d{4}-\d{2}$/.test(month &#124;&#124; '')` |
| [H03528 utilitiesPath](../../frontend/src/services/utilities-v2.js#L99) | [H00871 RoomDetailModal](../../frontend/src/components/RoomDetailModal.jsx#L49)<br>[H02118 ElectricitySettingsPage](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L43)<br>[H02284 UtilityConfigurationPage](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L49)<br>[H02310 WaterSettingsPage](../../frontend/src/pages/host/WaterSettingsPage.jsx#L44) · [E00780](../../frontend/src/components/RoomDetailModal.jsx#L333) · [E02695](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L238) · [E02700](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L360) · [E03011](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L276) · [E03012](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L280) · [E03057](../../frontend/src/pages/host/WaterSettingsPage.jsx#L257) · [E03064](../../frontend/src/pages/host/WaterSettingsPage.jsx#L380) | `section, { propertyId, month, roomId } = {}` | `ConditionalExpression` | — | — | `section === 'water'` · `section === 'water-settings'` · `section === 'electricity-settings'` · `section === 'settings'` · `propertyId != null && propertyId !== ''` · `month` · `roomId != null && roomId !== ''` · `query` |
| [H03529 utilitiesApi.getConfig](../../frontend/src/services/utilities-v2.js#L125) | [H00871 RoomDetailModal](../../frontend/src/components/RoomDetailModal.jsx#L49) | `propertyId, month, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | — | `month` |
| [H03530 utilitiesApi.saveConfig](../../frontend/src/services/utilities-v2.js#L135) | [H02122 executeSave](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L184)<br>[H02288 executeSave](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L205)<br>[H02314 executeSave](../../frontend/src/pages/host/WaterSettingsPage.jsx#L197) | `body, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00400` | — |
| [H03531 utilitiesApi.electricityLedger](../../frontend/src/services/utilities-v2.js#L142) | — | `propertyId, month, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | — | — |
| [H03532 utilitiesApi.saveElectricity](../../frontend/src/services/utilities-v2.js#L149) | [H02114 executeSave](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L442) | `body, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00402` | — |
| [H03533 utilitiesApi.recordElectricityBaseline](../../frontend/src/services/utilities-v2.js#L155) | [H02117 handleSubmitBaseline](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L514) | `body, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00403` | — |
| [H03534 utilitiesApi.electricityHistory](../../frontend/src/services/utilities-v2.js#L163) | [H01860 UtilityHistoryDrawer](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L31) | `propertyId, roomId, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | — | `roomId != null && roomId !== ''` |
| [H03535 utilitiesApi.waterLedger](../../frontend/src/services/utilities-v2.js#L174) | — | `propertyId, month, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | — | — |
| [H03536 utilitiesApi.saveWater](../../frontend/src/services/utilities-v2.js#L181) | [H02306 executeSave](../../frontend/src/pages/host/WaterManagementPage.jsx#L457) | `body, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00406` | — |
| [H03537 utilitiesApi.recordWaterBaseline](../../frontend/src/services/utilities-v2.js#L187) | [H02309 handleSubmitBaseline](../../frontend/src/pages/host/WaterManagementPage.jsx#L529) | `body, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00407` | — |
| [H03538 utilitiesApi.waterHistory](../../frontend/src/services/utilities-v2.js#L195) | [H01860 UtilityHistoryDrawer](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L31) | `propertyId, roomId, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | — | `roomId != null && roomId !== ''` |
| [H03539 utilitiesApi.notifyReadings](../../frontend/src/services/utilities-v2.js#L206) | [H01864 handleSend](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L48) | `body, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00409` | — |
| [H03540 meterRowKey](../../frontend/src/services/utilities-v2.js#L215) | [H01856 ElectricityReadingTable](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L45)<br>[H01872 WaterFixedFeeTable](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L24)<br>[H01874 WaterMeterReadingTable](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L45)<br>[H01877 WaterPerPersonTable](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L24)<br>[H02098 ElectricityManagementPage](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L61)<br>[H02290 WaterManagementPage](../../frontend/src/pages/host/WaterManagementPage.jsx#L65)<br>[H03545 computeMeterStats](../../frontend/src/services/utilities-v2.js#L389) | `row` | `LogicalExpression` | — | — | — |
| [H03541 toMilliUnits](../../frontend/src/services/utilities-v2.js#L226) | [H03542 formatMeterValue](../../frontend/src/services/utilities-v2.js#L239)<br>[H03543 evaluateMeterRow](../../frontend/src/services/utilities-v2.js#L255) | `raw` | `NullLiteral` · `BinaryExpression` | — | — | `!METER_SYNTAX.test(str)` |
| [H03542 formatMeterValue](../../frontend/src/services/utilities-v2.js#L239) | [H01856 ElectricityReadingTable](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L45)<br>[H01860 UtilityHistoryDrawer](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L31)<br>[H01863 UtilityNotifyReadingsModal](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L23)<br>[H01874 WaterMeterReadingTable](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L45) | `value` | `StringLiteral` · `ConditionalExpression` | [H03541 toMilliUnits](../../frontend/src/services/utilities-v2.js#L226)<br>[H03349 formatMeterUsage](../../frontend/src/services/room-utilities.js#L140) | — | `value === null &#124;&#124; value === undefined &#124;&#124; value === ''` · `milli === null` |
| [H03543 evaluateMeterRow](../../frontend/src/services/utilities-v2.js#L255) | [H01856 ElectricityReadingTable](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L45)<br>[H01874 WaterMeterReadingTable](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L45)<br>[H02098 ElectricityManagementPage](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L61)<br>[H02290 WaterManagementPage](../../frontend/src/pages/host/WaterManagementPage.jsx#L65)<br>[H03545 computeMeterStats](../../frontend/src/services/utilities-v2.js#L389) | `row, typedInput, minCubicMeters = row.minimumCubicMeters ?? 0` | `ObjectExpression` | [H03541 toMilliUnits](../../frontend/src/services/utilities-v2.js#L226) | — | `row.currentReading != null` · `typedInput !== undefined` · `minCubicMeters` · `row.status === 'FINALIZED'` · `row.consumption != null` · `consumptionMilli != null && consumptionMilli < minMilli` · `row.amount != null` · `row.status === 'ISSUE' &#124;&#124; row.status === 'FUTURE_LEASE' &#124;&#124; row.status === 'MISSING_INITIAL'` … |
| [H03544 parsePastedReadings](../../frontend/src/services/utilities-v2.js#L368) | [H01856 ElectricityReadingTable](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L45)<br>[H01874 WaterMeterReadingTable](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L45) | `clipboardText` | `NullLiteral` · `Identifier` | — | — | `typeof clipboardText !== 'string'` · `lines.length <= 1` · `!lines.every(val => METER_SYNTAX.test(val))` |
| [H03545 computeMeterStats](../../frontend/src/services/utilities-v2.js#L389) | [H02098 ElectricityManagementPage](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L61)<br>[H02290 WaterManagementPage](../../frontend/src/pages/host/WaterManagementPage.jsx#L65) | `rows, edits, isMeterBased` | `ObjectExpression` | [H03540 meterRowKey](../../frontend/src/services/utilities-v2.js#L215)<br>[H03543 evaluateMeterRow](../../frontend/src/services/utilities-v2.js#L255) | — | `row.status === 'FUTURE_LEASE'` · `row.status === 'ISSUE' &#124;&#124; row.status === 'MISSING_INITIAL'` · `isMeterBased ?? (row.calculationMethod == null &#124;&#124; row.calculationMethod === 'METER_BASED')` · `ev.consumptionMilli != null` · `row.status === 'FINALIZED'` · `ev.amount != null` · `ev.dirty` · `ev.valid` … |

## [frontend/tests/utilities-v2.test.js](../../frontend/tests/utilities-v2.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03806 readSrc](../../frontend/tests/utilities-v2.test.js#L27) | — | `rel` | `CallExpression` | — | — | — |

## [mobile/src/app/host/utilities.tsx](../../mobile/src/app/host/utilities.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82) | — | — | `ArrowFunctionExpression` · `JSXElement` | [H05694 utilityCurrentMonth](../../mobile/src/services/room-utilities.ts#L196)<br>[H04973 useAuth](../../mobile/src/context/auth-context.tsx#L56)<br>[H04985 useHost](../../mobile/src/context/host-context.tsx#L177)<br>[H04531 useManagedProperty](../../mobile/src/components/host/management-ui.tsx#L25)<br>[H05024 useRealtimeResource](../../mobile/src/hooks/use-realtime-resource.ts#L20)<br>[H04194 loadLedger](../../mobile/src/app/host/utilities.tsx#L184)<br>[H05718 summarizeUtilityStats](../../mobile/src/services/room-utilities.ts#L669)<br>[H05717 partitionUtilitySaveBatch](../../mobile/src/services/room-utilities.ts#L617)<br>[H05720 extractUtilityFloors](../../mobile/src/services/room-utilities.ts#L717)<br>[H05721 filterUtilityRows](../../mobile/src/services/room-utilities.ts#L732)<br>[H05698 utilityRowKey](../../mobile/src/services/room-utilities.ts#L263)<br>[H05710 buildUtilityDraft](../../mobile/src/services/room-utilities.ts#L412)<br>[H04203 handleSwitchMonth](../../mobile/src/app/host/utilities.tsx#L334)<br>[H05695 shiftUtilityMonth](../../mobile/src/services/room-utilities.ts#L221) … | — | `params.roomId && /^\d+$/.test(params.roomId)` · `params.month && /^\d{4}-(0[1-9]&#124;1[0-2])$/.test(params.month)` · `Object.keys(edits).length` · `!host.allowed &#124;&#124; !propertyId` · `hasUnsavedChanges` · `filters.status !== 'ALL'` · `filters.floor !== 'ALL'` · `filters.roomId != null` … |
| [H04194 loadLedger](../../mobile/src/app/host/utilities.tsx#L184) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82) | — | — | [H05058 tokenStore.get](../../mobile/src/services/auth.ts#L144)<br>[H05683 fetchUtilityLedger](../../mobile/src/services/room-utilities-api.ts#L39)<br>[H05686 readUtilityDrafts](../../mobile/src/services/room-utilities-draft.ts#L27)<br>[H05726 parseUtilityDrafts](../../mobile/src/services/room-utilities.ts#L843)<br>[H05698 utilityRowKey](../../mobile/src/services/room-utilities.ts#L263)<br>[H05711 hasRealUtilityEdit](../../mobile/src/services/room-utilities.ts#L445)<br>[H05688 clearUtilityDrafts](../../mobile/src/services/room-utilities-draft.ts#L65) | — | `!refreshing` · `!token` · `gen !== fetchGenRef.current &#124;&#124; controller.signal.aborted` · `userId` · `raw` · `targetRow && !targetRow.saved && hasRealUtilityEdit(targetRow, patch)` · `initialRoomId` · `target` … |
| [H04195 allRows](../../mobile/src/app/host/utilities.tsx#L252) | — | — | `LogicalExpression` | — | — | — |
| [H04196 stats](../../mobile/src/app/host/utilities.tsx#L255) | — | — | `CallExpression` | — | — | — |
| [H04197 batch](../../mobile/src/app/host/utilities.tsx#L258) | — | — | `CallExpression` | — | — | — |
| [H04198 floors](../../mobile/src/app/host/utilities.tsx#L261) | — | — | `CallExpression` | — | — | — |
| [H04199 filteredRows](../../mobile/src/app/host/utilities.tsx#L264) | — | — | `CallExpression` | — | — | — |
| [H04200 guardUnsaved](../../mobile/src/app/host/utilities.tsx#L287) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82)<br>[H04201 handleBack](../../mobile/src/app/host/utilities.tsx#L303)<br>[H04202 handleSwitchProperty](../../mobile/src/app/host/utilities.tsx#L317)<br>[H04203 handleSwitchMonth](../../mobile/src/app/host/utilities.tsx#L334) · [E04389](../../mobile/src/app/host/utilities.tsx#L793) | `action: () => void` | — | — | — | `hasUnsavedChanges` |
| [H04201 handleBack](../../mobile/src/app/host/utilities.tsx#L303) | [E04383](../../mobile/src/app/host/utilities.tsx#L720) | — | — | [H04200 guardUnsaved](../../mobile/src/app/host/utilities.tsx#L287) | — | `router.canGoBack()` |
| [H04202 handleSwitchProperty](../../mobile/src/app/host/utilities.tsx#L317) | [E04373](../../mobile/src/app/host/utilities.tsx#L554) | `nextPropertyId: number` | — | [H04200 guardUnsaved](../../mobile/src/app/host/utilities.tsx#L287) | — | `nextPropertyId === propertyId` |
| [H04203 handleSwitchMonth](../../mobile/src/app/host/utilities.tsx#L334) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82) · [E04374](../../mobile/src/app/host/utilities.tsx#L561) · [E04376](../../mobile/src/app/host/utilities.tsx#L581) · [E04401](../../mobile/src/app/host/utilities.tsx#L912) | `nextMonth: string` | — | [H04200 guardUnsaved](../../mobile/src/app/host/utilities.tsx#L287) | — | `nextMonth === month` |
| [H04204 handleChangeField](../../mobile/src/app/host/utilities.tsx#L348) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82) · [E04392](../../mobile/src/app/host/utilities.tsx#L853) · [E04405](../../mobile/src/app/host/utilities.tsx#L932) | `rowKey: string` · `patch: UtilityDraftPatch` | — | — | — | — |
| [H04205 handleSaveLocalDraft](../../mobile/src/app/host/utilities.tsx#L365) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82) · [E04394](../../mobile/src/app/host/utilities.tsx#L855) | `rowNumber?: string` | — | [H05687 writeUtilityDrafts](../../mobile/src/services/room-utilities-draft.ts#L45)<br>[H05725 serializeUtilityDrafts](../../mobile/src/services/room-utilities.ts#L829) | — | `!userId &#124;&#124; !propertyId` · `rowNumber` · `catch` |
| [H04206 handleRequestFinalizeSingle](../../mobile/src/app/host/utilities.tsx#L386) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82) · [E04395](../../mobile/src/app/host/utilities.tsx#L858) | `row: UtilityRow` | — | [H05698 utilityRowKey](../../mobile/src/services/room-utilities.ts#L263)<br>[H05716 findCarriedHandover](../../mobile/src/services/room-utilities.ts#L585)<br>[H05710 buildUtilityDraft](../../mobile/src/services/room-utilities.ts#L412)<br>[H05715 validateUtilityRow](../../mobile/src/services/room-utilities.ts#L561) | — | `!validation.valid` · `priorRow && linkedDraft` · `priorVal.valid` |
| [H04207 handleConfirmFinalize](../../mobile/src/app/host/utilities.tsx#L435) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82) · [E04407](../../mobile/src/app/host/utilities.tsx#L945) | — | `Identifier` | [H05058 tokenStore.get](../../mobile/src/services/auth.ts#L144)<br>[H05724 utilityEntryPayload](../../mobile/src/services/room-utilities.ts#L804)<br>[H05684 saveUtilityReadings](../../mobile/src/services/room-utilities-api.ts#L65)<br>[H05687 writeUtilityDrafts](../../mobile/src/services/room-utilities-draft.ts#L45)<br>[H05725 serializeUtilityDrafts](../../mobile/src/services/room-utilities.ts#L829)<br>[H05688 clearUtilityDrafts](../../mobile/src/services/room-utilities-draft.ts#L65) | — | `saveLockRef.current &#124;&#124; !propertyId &#124;&#124; confirmItems.length === 0` · `!token` · `userId` · `Object.keys(next).length > 0` · `confirmItems.length === 1` · `cause instanceof Error` · `cause instanceof HostError && cause.status === 409` · `Error` … |
| [H04208 handleGoNextRoom](../../mobile/src/app/host/utilities.tsx#L506) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82) · [E04398](../../mobile/src/app/host/utilities.tsx#L872) | `currentKey: string` | — | [H05722 findNextPendingUtilityRow](../../mobile/src/services/room-utilities.ts#L774)<br>[H05698 utilityRowKey](../../mobile/src/services/room-utilities.ts#L263) | — | `!nextRow` · `idx >= 0` |
| [H04209 toggleStatusStat](../../mobile/src/app/host/utilities.tsx#L540) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82) · [E04377](../../mobile/src/app/host/utilities.tsx#L625) | `target: UtilityStatusFilter` | — | — | — | `prev.status === target` |

## [mobile/src/components/host/utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04810 UtilityMonthPickerSheet](../../mobile/src/components/host/utilities-sheets.tsx#L49) | — | `{ visible, selectedMonth, currentMonth, onClose, onSelect, }: { visible: boolean; selectedMonth: string; currentMonth?: string; onClose: () => voi` | `NullLiteral` · `JSXElement` | [H05694 utilityCurrentMonth](../../mobile/src/services/room-utilities.ts#L196) | — | `!visible` |
| [H04811 UtilityMonthPickerContent](../../mobile/src/components/host/utilities-sheets.tsx#L79) | — | `{ selectedMonth, currentMonth, onClose, onSelect, }: { selectedMonth: string; currentMonth: string; onClose: () => void; onSelect: (month: string)` | `JSXElement` | [H04971 useReducedMotionPreference](../../mobile/src/constants/motion.ts#L134)<br>[H05696 formatUtilityMonth](../../mobile/src/services/room-utilities.ts#L238) | — | `reduced` · `isCurrent` · `isFuture` |
| [H04812 UtilityDatePickerSheet](../../mobile/src/components/host/utilities-sheets.tsx#L212) | — | `{ visible, roomNumber, selectedDate, minDate, maxDate, onClose, onSelect, }: { visible: boolean; roomNumber: string; selectedDate: string; minDate` | `NullLiteral` · `JSXElement` | [H04971 useReducedMotionPreference](../../mobile/src/constants/motion.ts#L134)<br>[H05727 listDatesInRange](../../mobile/src/services/room-utilities.ts#L875)<br>[H05697 formatIsoDateVi](../../mobile/src/services/room-utilities.ts#L251) | — | `!visible` · `reduced` · `minDate && maxDate` |
| [H04813 UtilityFilterSheet](../../mobile/src/components/host/utilities-sheets.tsx#L301) | — | `{ visible, value, floors, rows, onClose, onApply, }: { visible: boolean; value: UtilityFilterValue; floors: string[]; rows: readonly UtilityRow[];` | `NullLiteral` · `JSXElement` | — | — | `!visible` |
| [H04814 UtilityFilterSheetContent](../../mobile/src/components/host/utilities-sheets.tsx#L334) | — | `{ value, floors, rows, onClose, onApply, }: { value: UtilityFilterValue; floors: string[]; rows: readonly UtilityRow[]; onClose: () => void; onApp` | `JSXElement` | [H04971 useReducedMotionPreference](../../mobile/src/constants/motion.ts#L134) | — | `reduced` · `floors.length > 0` · `uniqueRooms.length > 0` |
| [H04815 UtilityFinalizeConfirmSheet](../../mobile/src/components/host/utilities-sheets.tsx#L494) | — | `{ visible, month, items, busy, error, onClose, onConfirm, }: { visible: boolean; month: string; items: UtilityBatchItem[]; busy: boolean; error: s` | `NullLiteral` · `JSXElement` | [H04971 useReducedMotionPreference](../../mobile/src/constants/motion.ts#L134)<br>[H05696 formatUtilityMonth](../../mobile/src/services/room-utilities.ts#L238)<br>[H05697 formatIsoDateVi](../../mobile/src/services/room-utilities.ts#L251)<br>[H05705 formatMeterUsage](../../mobile/src/services/room-utilities.ts#L339)<br>[H05706 formatVndAmount](../../mobile/src/services/room-utilities.ts#L355)<br>[H05700 waterModeLabel](../../mobile/src/services/room-utilities.ts#L282) | — | `!visible &#124;&#124; items.length === 0` · `reduced` · `isSingle` · `first.draft.waterMode === 'METER'` · `first.draft.waterMode === 'PER_PERSON'` · `item.row.tenantName` · `item.draft.waterMode === 'METER'` · `busy` |
| [H04816 UtilityMenuSheet](../../mobile/src/components/host/utilities-sheets.tsx#L676) | — | `{ visible, validUnsavedCount, hasAnyDrafts, editable, onClose, onBatchFinalize, onClearDrafts, }: { visible: boolean; validUnsavedCount: number; h` | `NullLiteral` · `JSXElement` | [H04971 useReducedMotionPreference](../../mobile/src/constants/motion.ts#L134) | — | `!visible` · `reduced` |

## [mobile/src/components/host/utility-room-card.tsx](../../mobile/src/components/host/utility-room-card.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04817 UtilityRoomCard](../../mobile/src/components/host/utility-room-card.tsx#L56) | — | `{ row, draft, validation, edited, expanded, editable, preview, unlockedFinalized, carriedDate, justFinalized, hasNextRoom, onToggleExpand, onChang` | `JSXElement` | [H04971 useReducedMotionPreference](../../mobile/src/constants/motion.ts#L134)<br>[H05699 isUtilityRowFinal](../../mobile/src/services/room-utilities.ts#L273)<br>[H05705 formatMeterUsage](../../mobile/src/services/room-utilities.ts#L339)<br>[H05697 formatIsoDateVi](../../mobile/src/services/room-utilities.ts#L251)<br>[H05706 formatVndAmount](../../mobile/src/services/room-utilities.ts#L355)<br>[H05700 waterModeLabel](../../mobile/src/services/room-utilities.ts#L282)<br>[H05707 sanitizeDecimalInput](../../mobile/src/services/room-utilities.ts#L371)<br>[H05708 sanitizeIntegerInput](../../mobile/src/services/room-utilities.ts#L388) | — | `edited &#124;&#124; !row.saved` · `electricityAmount !== null && waterAmount !== null` · `preview` · `row.issue` · `edited` · `isFinal` · `row.handover && row.saved?.readOn === row.periodEnd` · `draft.waterMode === 'METER'` … |

## [mobile/src/services/room-utilities-api.ts](../../mobile/src/services/room-utilities-api.ts)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05682 validateLedger](../../mobile/src/services/room-utilities-api.ts#L19) | [H05683 fetchUtilityLedger](../../mobile/src/services/room-utilities-api.ts#L39)<br>[H05684 saveUtilityReadings](../../mobile/src/services/room-utilities-api.ts#L65) | `data: unknown` | `TSAsExpression` | — | — | `biểu thức tại dòng 7` · `HostError` |
| [H05683 fetchUtilityLedger](../../mobile/src/services/room-utilities-api.ts#L39) | [H04194 loadLedger](../../mobile/src/app/host/utilities.tsx#L184) | `propertyId: number, month: string, token: string, signal: AbortSignal` | `CallExpression` | [H05396 hostRequest](../../mobile/src/services/host.ts#L50)<br>[H05682 validateLedger](../../mobile/src/services/room-utilities-api.ts#L19) | — | — |
| [H05684 saveUtilityReadings](../../mobile/src/services/room-utilities-api.ts#L65) | [H04207 handleConfirmFinalize](../../mobile/src/app/host/utilities.tsx#L435) | `request: UtilitySaveRequest, token: string, signal: AbortSignal` | `CallExpression` | [H05396 hostRequest](../../mobile/src/services/host.ts#L50)<br>[H05682 validateLedger](../../mobile/src/services/room-utilities-api.ts#L19) | — | — |

## [mobile/src/services/room-utilities-draft.ts](../../mobile/src/services/room-utilities-draft.ts)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05685 draftFile](../../mobile/src/services/room-utilities-draft.ts#L16) | [H05686 readUtilityDrafts](../../mobile/src/services/room-utilities-draft.ts#L27)<br>[H05687 writeUtilityDrafts](../../mobile/src/services/room-utilities-draft.ts#L45)<br>[H05688 clearUtilityDrafts](../../mobile/src/services/room-utilities-draft.ts#L65) | `userId: number, propertyId: number, month: string` | `NewExpression` | — | — | — |
| [H05686 readUtilityDrafts](../../mobile/src/services/room-utilities-draft.ts#L27) | [H04194 loadLedger](../../mobile/src/app/host/utilities.tsx#L184) | `userId: number, propertyId: number, month: string` | `ConditionalExpression` · `NullLiteral` | [H05685 draftFile](../../mobile/src/services/room-utilities-draft.ts#L16) | — | `file.exists` · `catch` |
| [H05687 writeUtilityDrafts](../../mobile/src/services/room-utilities-draft.ts#L45) | [H04205 handleSaveLocalDraft](../../mobile/src/app/host/utilities.tsx#L365)<br>[H04207 handleConfirmFinalize](../../mobile/src/app/host/utilities.tsx#L435) | `userId: number, propertyId: number, month: string, contents: string` | — | [H05685 draftFile](../../mobile/src/services/room-utilities-draft.ts#L16) | — | — |
| [H05688 clearUtilityDrafts](../../mobile/src/services/room-utilities-draft.ts#L65) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82)<br>[H04194 loadLedger](../../mobile/src/app/host/utilities.tsx#L184)<br>[H04207 handleConfirmFinalize](../../mobile/src/app/host/utilities.tsx#L435) · [E04410](../../mobile/src/app/host/utilities.tsx#L960) | `userId: number, propertyId: number, month: string` | — | [H05685 draftFile](../../mobile/src/services/room-utilities-draft.ts#L16) | — | `file.exists` |

## [mobile/src/services/room-utilities-draft.web.ts](../../mobile/src/services/room-utilities-draft.web.ts)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05689 key](../../mobile/src/services/room-utilities-draft.web.ts#L12) | [H05690 readUtilityDrafts](../../mobile/src/services/room-utilities-draft.web.ts#L21)<br>[H05691 writeUtilityDrafts](../../mobile/src/services/room-utilities-draft.web.ts#L37)<br>[H05692 clearUtilityDrafts](../../mobile/src/services/room-utilities-draft.web.ts#L50) | `userId: number, propertyId: number, month: string` | `TemplateLiteral` | — | — | — |
| [H05690 readUtilityDrafts](../../mobile/src/services/room-utilities-draft.web.ts#L21) | — | `userId: number, propertyId: number, month: string` | `CallExpression` · `NullLiteral` | [H05689 key](../../mobile/src/services/room-utilities-draft.web.ts#L12) | — | `catch` |
| [H05691 writeUtilityDrafts](../../mobile/src/services/room-utilities-draft.web.ts#L37) | — | `userId: number, propertyId: number, month: string, contents: string` | — | [H05689 key](../../mobile/src/services/room-utilities-draft.web.ts#L12) | — | — |
| [H05692 clearUtilityDrafts](../../mobile/src/services/room-utilities-draft.web.ts#L50) | — | `userId: number, propertyId: number, month: string` | — | [H05689 key](../../mobile/src/services/room-utilities-draft.web.ts#L12) | — | — |

## [mobile/src/services/room-utilities.ts](../../mobile/src/services/room-utilities.ts)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05693 waterCalculationUnit](../../mobile/src/services/room-utilities.ts#L24) | [H04132 RoomTypeDetailContent](../../mobile/src/app/host/room-type-detail.tsx#L75)<br>[H04149 RoomTypeEditorContent](../../mobile/src/app/host/room-type.tsx#L106)<br>[H04228 RoomDetailContent](../../mobile/src/app/rooms/%5BroomTypeId%5D.tsx#L86)<br>[H05597 buildComparisonSections](../../mobile/src/services/room-comparison.ts#L206) | `method?: WaterCalculationMethod &#124; null` | `LogicalExpression` | — | — | — |
| [H05694 utilityCurrentMonth](../../mobile/src/services/room-utilities.ts#L196) | [H03992 HostBillingScreen](../../mobile/src/app/host/billing.tsx#L103)<br>[H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82)<br>[H04810 UtilityMonthPickerSheet](../../mobile/src/components/host/utilities-sheets.tsx#L49)<br>[H05695 shiftUtilityMonth](../../mobile/src/services/room-utilities.ts#L221) | `now: Date = new Date()` | `TemplateLiteral` | — | — | `y && m` · `catch` |
| [H05695 shiftUtilityMonth](../../mobile/src/services/room-utilities.ts#L221) | [H03992 HostBillingScreen](../../mobile/src/app/host/billing.tsx#L103)<br>[H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82) · [E03936](../../mobile/src/app/host/billing.tsx#L442) · [E03938](../../mobile/src/app/host/billing.tsx#L463) · [E04374](../../mobile/src/app/host/utilities.tsx#L561) · [E04376](../../mobile/src/app/host/utilities.tsx#L581) | `month: string, delta: number` | `CallExpression` · `TemplateLiteral` | [H05694 utilityCurrentMonth](../../mobile/src/services/room-utilities.ts#L196) | — | `!match` |
| [H05696 formatUtilityMonth](../../mobile/src/services/room-utilities.ts#L238) | [H03992 HostBillingScreen](../../mobile/src/app/host/billing.tsx#L103)<br>[H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82)<br>[H04811 UtilityMonthPickerContent](../../mobile/src/components/host/utilities-sheets.tsx#L79)<br>[H04815 UtilityFinalizeConfirmSheet](../../mobile/src/components/host/utilities-sheets.tsx#L494) | `month?: string &#124; null` | `LogicalExpression` · `TemplateLiteral` | — | — | `!month &#124;&#124; !/^\d{4}-\d{2}$/.test(month)` |
| [H05697 formatIsoDateVi](../../mobile/src/services/room-utilities.ts#L251) | [H04812 UtilityDatePickerSheet](../../mobile/src/components/host/utilities-sheets.tsx#L212)<br>[H04815 UtilityFinalizeConfirmSheet](../../mobile/src/components/host/utilities-sheets.tsx#L494)<br>[H04817 UtilityRoomCard](../../mobile/src/components/host/utility-room-card.tsx#L56)<br>[H05715 validateUtilityRow](../../mobile/src/services/room-utilities.ts#L561) | `iso?: string &#124; null` | `LogicalExpression` · `TemplateLiteral` | — | — | `!iso &#124;&#124; !/^\d{4}-\d{2}-\d{2}$/.test(iso)` |
| [H05698 utilityRowKey](../../mobile/src/services/room-utilities.ts#L263) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82)<br>[H04194 loadLedger](../../mobile/src/app/host/utilities.tsx#L184)<br>[H04206 handleRequestFinalizeSingle](../../mobile/src/app/host/utilities.tsx#L386)<br>[H04208 handleGoNextRoom](../../mobile/src/app/host/utilities.tsx#L506)<br>[H05716 findCarriedHandover](../../mobile/src/services/room-utilities.ts#L585)<br>[H05717 partitionUtilitySaveBatch](../../mobile/src/services/room-utilities.ts#L617)<br>[H05721 filterUtilityRows](../../mobile/src/services/room-utilities.ts#L732)<br>[H05722 findNextPendingUtilityRow](../../mobile/src/services/room-utilities.ts#L774)<br>[H05723 isPending](../../mobile/src/services/room-utilities.ts#L789) | `row: Pick<UtilityRow, … &#124; …>` | `LogicalExpression` | — | — | — |
| [H05699 isUtilityRowFinal](../../mobile/src/services/room-utilities.ts#L273) | [H04817 UtilityRoomCard](../../mobile/src/components/host/utility-room-card.tsx#L56)<br>[H05718 summarizeUtilityStats](../../mobile/src/services/room-utilities.ts#L669)<br>[H05721 filterUtilityRows](../../mobile/src/services/room-utilities.ts#L732)<br>[H05723 isPending](../../mobile/src/services/room-utilities.ts#L789) | `row: Pick<UtilityRow, …>` | `CallExpression` | — | — | — |
| [H05700 waterModeLabel](../../mobile/src/services/room-utilities.ts#L282) | [H04815 UtilityFinalizeConfirmSheet](../../mobile/src/components/host/utilities-sheets.tsx#L494)<br>[H04817 UtilityRoomCard](../../mobile/src/components/host/utility-room-card.tsx#L56) | `mode?: WaterMode &#124; null` | `LogicalExpression` | — | — | — |
| [H05701 textValue](../../mobile/src/services/room-utilities.ts#L293) | [H05710 buildUtilityDraft](../../mobile/src/services/room-utilities.ts#L412) | `value: number &#124; string &#124; null &#124; undefined` | `ConditionalExpression` | — | — | `value == null` |
| [H05702 previousDay](../../mobile/src/services/room-utilities.ts#L303) | [H05716 findCarriedHandover](../../mobile/src/services/room-utilities.ts#L585) | `isoDate: string` | `CallExpression` | — | — | — |
| [H05703 parseMeterMilliUnits](../../mobile/src/services/room-utilities.ts#L316) | [H05713 computeMeter](../../mobile/src/services/room-utilities.ts#L473) | `value: string` | `NullLiteral` · `BinaryExpression` | — | — | `!METER_SYNTAX.test(value)` |
| [H05704 formatVietnameseInteger](../../mobile/src/services/room-utilities.ts#L328) | [H05705 formatMeterUsage](../../mobile/src/services/room-utilities.ts#L339)<br>[H05706 formatVndAmount](../../mobile/src/services/room-utilities.ts#L355) | `value: bigint` | `CallExpression` | — | — | — |
| [H05705 formatMeterUsage](../../mobile/src/services/room-utilities.ts#L339) | [H04815 UtilityFinalizeConfirmSheet](../../mobile/src/components/host/utilities-sheets.tsx#L494)<br>[H04817 UtilityRoomCard](../../mobile/src/components/host/utility-room-card.tsx#L56) | `milliUnits: bigint &#124; null &#124; undefined` | `StringLiteral` · `TemplateLiteral` | [H05704 formatVietnameseInteger](../../mobile/src/services/room-utilities.ts#L328) | — | `milliUnits == null` · `negative` · `fraction` |
| [H05706 formatVndAmount](../../mobile/src/services/room-utilities.ts#L355) | [H04815 UtilityFinalizeConfirmSheet](../../mobile/src/components/host/utilities-sheets.tsx#L494)<br>[H04817 UtilityRoomCard](../../mobile/src/components/host/utility-room-card.tsx#L56) | `amount: bigint &#124; number &#124; string &#124; null &#124; undefined` | `StringLiteral` · `TemplateLiteral` | [H05704 formatVietnameseInteger](../../mobile/src/services/room-utilities.ts#L328) | — | `amount == null &#124;&#124; amount === ''` · `typeof amount === 'bigint'` · `catch` |
| [H05707 sanitizeDecimalInput](../../mobile/src/services/room-utilities.ts#L371) | [H04817 UtilityRoomCard](../../mobile/src/components/host/utility-room-card.tsx#L56) · [E05726](../../mobile/src/components/host/utility-room-card.tsx#L357) · [E05727](../../mobile/src/components/host/utility-room-card.tsx#L376) · [E05730](../../mobile/src/components/host/utility-room-card.tsx#L452) · [E05731](../../mobile/src/components/host/utility-room-card.tsx#L471) | `raw: string` | `CallExpression` · `TemplateLiteral` | — | — | `firstDot === -1` |
| [H05708 sanitizeIntegerInput](../../mobile/src/services/room-utilities.ts#L388) | [H04817 UtilityRoomCard](../../mobile/src/components/host/utility-room-card.tsx#L56) · [E05728](../../mobile/src/components/host/utility-room-card.tsx#L396) · [E05732](../../mobile/src/components/host/utility-room-card.tsx#L493) · [E05733](../../mobile/src/components/host/utility-room-card.tsx#L523) | `raw: string, maxDigits = 9` | `CallExpression` | — | — | — |
| [H05709 utilityOccupantCount](../../mobile/src/services/room-utilities.ts#L399) | [H05710 buildUtilityDraft](../../mobile/src/services/room-utilities.ts#L412) | `row: UtilityRow, readOn: string` | `MemberExpression` | — | — | `!row.stays?.length &#124;&#124; !readOn &#124;&#124; !row.periodStart` |
| [H05710 buildUtilityDraft](../../mobile/src/services/room-utilities.ts#L412) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82)<br>[H04206 handleRequestFinalizeSingle](../../mobile/src/app/host/utilities.tsx#L386)<br>[H05711 hasRealUtilityEdit](../../mobile/src/services/room-utilities.ts#L445)<br>[H05716 findCarriedHandover](../../mobile/src/services/room-utilities.ts#L585)<br>[H05717 partitionUtilitySaveBatch](../../mobile/src/services/room-utilities.ts#L617) | `row: UtilityRow, changes?: UtilityDraftPatch &#124; null, preceding?: UtilityDraft &#124; null` | `ObjectExpression` | [H05701 textValue](../../mobile/src/services/room-utilities.ts#L293)<br>[H05709 utilityOccupantCount](../../mobile/src/services/room-utilities.ts#L399) | — | — |
| [H05711 hasRealUtilityEdit](../../mobile/src/services/room-utilities.ts#L445) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82)<br>[H04194 loadLedger](../../mobile/src/app/host/utilities.tsx#L184)<br>[H05716 findCarriedHandover](../../mobile/src/services/room-utilities.ts#L585)<br>[H05717 partitionUtilitySaveBatch](../../mobile/src/services/room-utilities.ts#L617)<br>[H05721 filterUtilityRows](../../mobile/src/services/room-utilities.ts#L732)<br>[H05723 isPending](../../mobile/src/services/room-utilities.ts#L789) | `row: UtilityRow, changes?: UtilityDraftPatch &#124; null, preceding?: UtilityDraft &#124; null` | `BooleanLiteral` · `CallExpression` | [H05710 buildUtilityDraft](../../mobile/src/services/room-utilities.ts#L412) | — | `!changes &#124;&#124; Object.keys(changes).length === 0` |
| [H05712 assessUtilityDraft](../../mobile/src/services/room-utilities.ts#L463) | [H05715 validateUtilityRow](../../mobile/src/services/room-utilities.ts#L561) | `draft: UtilityDraft` | `ObjectExpression` | [H05713 computeMeter](../../mobile/src/services/room-utilities.ts#L473)<br>[H05714 charge](../../mobile/src/services/room-utilities.ts#L534) | — | `!draft.readOn &#124;&#124; !/^\d{4}-\d{2}-\d{2}$/.test(draft.readOn)` · `!RATE_SYNTAX.test(draft[key].trim())` · `draft.waterMode === 'METER'` · `draft.waterMode === 'PER_PERSON'` · `draft.occupantCount.trim() === ''` · `!/^\d{1,3}$/.test(countText) &#124;&#124; Number(countText) > 200` · `electricityAmount !== null && waterAmount !== null` |
| [H05713 computeMeter](../../mobile/src/services/room-utilities.ts#L473) | [H05712 assessUtilityDraft](../../mobile/src/services/room-utilities.ts#L463) | `startKey: … &#124; …, endKey: … &#124; …` | `NullLiteral` · `Identifier` | [H05703 parseMeterMilliUnits](../../mobile/src/services/room-utilities.ts#L316) | — | `!METER_SYNTAX.test(startVal)` · `!METER_SYNTAX.test(endVal)` · `errors[startKey] &#124;&#124; errors[endKey]` · `diff < 0n` |
| [H05714 charge](../../mobile/src/services/room-utilities.ts#L534) | [H05712 assessUtilityDraft](../../mobile/src/services/room-utilities.ts#L463) | `unitsMilli: bigint &#124; null, rateKey: … &#124; …` | `NullLiteral` · `BinaryExpression` | — | — | `unitsMilli === null &#124;&#124; errors[rateKey]` |
| [H05715 validateUtilityRow](../../mobile/src/services/room-utilities.ts#L561) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82)<br>[H04206 handleRequestFinalizeSingle](../../mobile/src/app/host/utilities.tsx#L386)<br>[H05717 partitionUtilitySaveBatch](../../mobile/src/services/room-utilities.ts#L617) | `row: UtilityRow, draft: UtilityDraft` | `ObjectExpression` | [H05712 assessUtilityDraft](../../mobile/src/services/room-utilities.ts#L463)<br>[H05697 formatIsoDateVi](../../mobile/src/services/room-utilities.ts#L251) | — | `!errors.readOn && row.periodStart && row.latestReadOn` · `draft.readOn < row.periodStart &#124;&#124; draft.readOn > row.latestReadOn` |
| [H05716 findCarriedHandover](../../mobile/src/services/room-utilities.ts#L585) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82)<br>[H04206 handleRequestFinalizeSingle](../../mobile/src/app/host/utilities.tsx#L386)<br>[H05717 partitionUtilitySaveBatch](../../mobile/src/services/room-utilities.ts#L617)<br>[H05721 filterUtilityRows](../../mobile/src/services/room-utilities.ts#L732) | `row: UtilityRow, allRows: readonly UtilityRow[], edits: Record<string, UtilityDraftPatch>` | `ObjectExpression` | [H05702 previousDay](../../mobile/src/services/room-utilities.ts#L303)<br>[H05711 hasRealUtilityEdit](../../mobile/src/services/room-utilities.ts#L445)<br>[H05698 utilityRowKey](../../mobile/src/services/room-utilities.ts#L263)<br>[H05710 buildUtilityDraft](../../mobile/src/services/room-utilities.ts#L412) | — | `!row.periodStart` · `!prior` · `priorDraft.readOn === prior.periodEnd` |
| [H05717 partitionUtilitySaveBatch](../../mobile/src/services/room-utilities.ts#L617) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82)<br>[H05718 summarizeUtilityStats](../../mobile/src/services/room-utilities.ts#L669) | `rows: readonly UtilityRow[], edits: Record<string, UtilityDraftPatch>` | `ObjectExpression` | [H05698 utilityRowKey](../../mobile/src/services/room-utilities.ts#L263)<br>[H05711 hasRealUtilityEdit](../../mobile/src/services/room-utilities.ts#L445)<br>[H05710 buildUtilityDraft](../../mobile/src/services/room-utilities.ts#L412)<br>[H05715 validateUtilityRow](../../mobile/src/services/room-utilities.ts#L561)<br>[H05716 findCarriedHandover](../../mobile/src/services/room-utilities.ts#L585) | — | `!row.handover` · `!hasRealUtilityEdit(row, edits[key])` · `!hasRealUtilityEdit(row, edits[key], linkedDraft)` |
| [H05718 summarizeUtilityStats](../../mobile/src/services/room-utilities.ts#L669) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82) | `rows: readonly UtilityRow[], edits: Record<string, UtilityDraftPatch>` | `ObjectExpression` | [H05717 partitionUtilitySaveBatch](../../mobile/src/services/room-utilities.ts#L617)<br>[H05699 isUtilityRowFinal](../../mobile/src/services/room-utilities.ts#L273) | — | `row.issue` · `isUtilityRowFinal(row)` |
| [H05719 foldVietnamese](../../mobile/src/services/room-utilities.ts#L701) | [H05721 filterUtilityRows](../../mobile/src/services/room-utilities.ts#L732) | `text?: string &#124; null` | `CallExpression` | — | — | — |
| [H05720 extractUtilityFloors](../../mobile/src/services/room-utilities.ts#L717) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82) | `rows: readonly UtilityRow[]` | `CallExpression` | — | — | `label` |
| [H05721 filterUtilityRows](../../mobile/src/services/room-utilities.ts#L732) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82) | `rows: readonly UtilityRow[], edits: Record<string, UtilityDraftPatch>, filter: { search: string; status: UtilityStatusFilter; floor: string; roomId: number &#124; null; }` | `CallExpression` · `BooleanLiteral` | [H05719 foldVietnamese](../../mobile/src/services/room-utilities.ts#L701)<br>[H05698 utilityRowKey](../../mobile/src/services/room-utilities.ts#L263)<br>[H05716 findCarriedHandover](../../mobile/src/services/room-utilities.ts#L585)<br>[H05711 hasRealUtilityEdit](../../mobile/src/services/room-utilities.ts#L445)<br>[H05699 isUtilityRowFinal](../../mobile/src/services/room-utilities.ts#L273) | — | `filter.roomId != null && row.roomId !== filter.roomId` · `filter.floor !== 'ALL' && (row.floor &#124;&#124; '').trim() !== filter.floor` · `filter.status === 'FINALIZED' && (!isUtilityRowFinal(row) &#124;&#124; edited)` · `filter.status === 'UNRECORDED' && (isUtilityRowFinal(row) &#124;&#124; Boolean(row.issue) &#124;&#124; edited)` · `filter.status === 'UNSAVED' && !edited` · `filter.status === 'ISSUE' && !row.issue` · `query` · `!hay.includes(query)` |
| [H05722 findNextPendingUtilityRow](../../mobile/src/services/room-utilities.ts#L774) | [H04193 HostUtilitiesScreen](../../mobile/src/app/host/utilities.tsx#L82)<br>[H04208 handleGoNextRoom](../../mobile/src/app/host/utilities.tsx#L506) | `rows: readonly UtilityRow[], currentKey: string &#124; null, edits: Record<string, UtilityDraftPatch>` | `NullLiteral` · `LogicalExpression` | [H05698 utilityRowKey](../../mobile/src/services/room-utilities.ts#L263) | — | `!rows.length` · `currentKey` · `startIdx >= 0` |
| [H05723 isPending](../../mobile/src/services/room-utilities.ts#L789) | — | `row: UtilityRow` | `BooleanLiteral` · `LogicalExpression` | [H05711 hasRealUtilityEdit](../../mobile/src/services/room-utilities.ts#L445)<br>[H05698 utilityRowKey](../../mobile/src/services/room-utilities.ts#L263)<br>[H05699 isUtilityRowFinal](../../mobile/src/services/room-utilities.ts#L273) | — | `row.issue` |
| [H05724 utilityEntryPayload](../../mobile/src/services/room-utilities.ts#L804) | [H04207 handleConfirmFinalize](../../mobile/src/app/host/utilities.tsx#L435) | `row: UtilityRow, draft: UtilityDraft` | `ObjectExpression` | — | — | `draft.waterMode === 'METER'` · `draft.waterMode === 'PER_PERSON' && draft.occupantCount.trim() !== ''` |
| [H05725 serializeUtilityDrafts](../../mobile/src/services/room-utilities.ts#L829) | [H04205 handleSaveLocalDraft](../../mobile/src/app/host/utilities.tsx#L365)<br>[H04207 handleConfirmFinalize](../../mobile/src/app/host/utilities.tsx#L435) | `edits: Record<string, UtilityDraftPatch>` | `CallExpression` | — | — | — |
| [H05726 parseUtilityDrafts](../../mobile/src/services/room-utilities.ts#L843) | [H04194 loadLedger](../../mobile/src/app/host/utilities.tsx#L184) | `raw: string` | `ObjectExpression` · `Identifier` | — | — | `data?.version !== 1 &#124;&#124; typeof data.edits !== 'object' &#124;&#124; !data.edits` · `typeof rawPatch !== 'object' &#124;&#124; !rawPatch` · `typeof p[field] === 'string'` · `field === 'waterMode'` · `p[field] === 'METER' &#124;&#124; p[field] === 'PER_PERSON' &#124;&#124; p[field] === 'FIXED'` · `Object.keys(patch).length > 0` |
| [H05727 listDatesInRange](../../mobile/src/services/room-utilities.ts#L875) | [H04812 UtilityDatePickerSheet](../../mobile/src/components/host/utilities-sheets.tsx#L212) | `startIso?: string &#124; null, endIso?: string &#124; null` | `ArrayExpression` · `Identifier` | — | — | `biểu thức tại dòng 637` |

## [mobile/tests/room-utilities.test.ts](../../mobile/tests/room-utilities.test.ts)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05946 constructor](../../mobile/tests/room-utilities.test.ts#L24) | — | `locale: string` | — | — | — | — |
| [H05947 format](../../mobile/tests/room-utilities.test.ts#L34) | — | `value: number &#124; bigint` | `CallExpression` | — | — | `typeof value === 'bigint'` · `TypeError` |
| [H05948 loadTsModule](../../mobile/tests/room-utilities.test.ts#L44) | — | `relativePath: string` | `TSAsExpression` | — | — | — |

## [src/main/java/org/hlrcs/controller/RoomUtilityController.java](../../src/main/java/org/hlrcs/controller/RoomUtilityController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06430 RoomUtilityController.list](../../src/main/java/org/hlrcs/controller/RoomUtilityController.java#L36) | — | `propertyId · Integer @RequestParam` · `month · String @RequestParam` | `ApiResponse<RoomUtilityService.Ledger>` | [H08910 RoomUtilityService.list](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L106) | `A00348` | — |
| [H06431 RoomUtilityController.save](../../src/main/java/org/hlrcs/controller/RoomUtilityController.java#L51) | — | `request · RoomUtilityRequest @Valid @RequestBody` | `ApiResponse<RoomUtilityService.Ledger>` | [H08911 RoomUtilityService.save](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L121) | `A00349` | — |

## [src/main/java/org/hlrcs/controller/UtilityModuleController.java](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06482 UtilityModuleController.getConfig](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L41) | — | `propertyId · Integer @RequestParam` · `month · String @RequestParam(required = false)` | `ApiResponse<PropertyUtilityConfigService.ConfigView>` | [H08449 PropertyUtilityConfigService.getConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L89) | `A00399` | — |
| [H06483 UtilityModuleController.saveConfig](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L58) | — | `request · UtilityModuleRequest.ConfigSave @Valid @RequestBody` | `ApiResponse<PropertyUtilityConfigService.ConfigView>` | [H08452 PropertyUtilityConfigService.saveConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L129) | `A00400` | — |
| [H06484 UtilityModuleController.electricityLedger](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L74) | — | `propertyId · Integer @RequestParam` · `month · String @RequestParam` | `ApiResponse<UtilityModuleService.ElectricityLedger>` | [H09119 UtilityModuleService.electricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L274) | `A00401` | — |
| [H06485 UtilityModuleController.saveElectricity](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L91) | — | `request · UtilityModuleRequest.ElectricitySave @Valid @RequestBody` | `ApiResponse<UtilityModuleService.ElectricityLedger>` | [H09120 UtilityModuleService.saveElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L291) | `A00402` | — |
| [H06486 UtilityModuleController.recordElectricityBaseline](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L107) | — | `request · UtilityModuleRequest.MeterBaselineSave @Valid @RequestBody` | `ApiResponse<UtilityModuleService.BaselineLogItem>` | [H09123 UtilityModuleService.recordMeterBaseline](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L523) | `A00403` | — |
| [H06487 UtilityModuleController.electricityHistory](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L123) | — | `propertyId · Integer @RequestParam` · `roomId · Integer @RequestParam(required = false)` | `ApiResponse<UtilityModuleService.UtilityHistory>` | [H09126 UtilityModuleService.history](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L740) | `A00404` | — |
| [H06488 UtilityModuleController.waterLedger](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L140) | — | `propertyId · Integer @RequestParam` · `month · String @RequestParam` | `ApiResponse<UtilityModuleService.WaterLedger>` | [H09121 UtilityModuleService.waterLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L385) | `A00405` | — |
| [H06489 UtilityModuleController.saveWater](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L157) | — | `request · UtilityModuleRequest.WaterSave @Valid @RequestBody` | `ApiResponse<UtilityModuleService.WaterLedger>` | [H09122 UtilityModuleService.saveWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L402) | `A00406` | — |
| [H06490 UtilityModuleController.recordWaterBaseline](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L173) | — | `request · UtilityModuleRequest.MeterBaselineSave @Valid @RequestBody` | `ApiResponse<UtilityModuleService.BaselineLogItem>` | [H09123 UtilityModuleService.recordMeterBaseline](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L523) | `A00407` | — |
| [H06491 UtilityModuleController.waterHistory](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L189) | — | `propertyId · Integer @RequestParam` · `roomId · Integer @RequestParam(required = false)` | `ApiResponse<UtilityModuleService.UtilityHistory>` | [H09126 UtilityModuleService.history](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L740) | `A00408` | — |
| [H06492 UtilityModuleController.notifyReadings](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L206) | — | `request · UtilityModuleRequest.NotifyReadings @Valid @RequestBody` | `ApiResponse<BillingNotificationService.UtilityNotifyResult>` | [H07661 BillingNotificationService.notifyUtilityReadings](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L559) | `A00409` | — |

## [src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06689 UtilityModuleRequest.UtilityModuleRequest](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L23) | — | — | — | — | — | — |

## [src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06719 WaterCalculationMethod.fromContractUnit](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L53) | [H09135 UtilityModuleService.resolveWaterTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1112) | `unit · String` | `WaterCalculationMethod` | — | — | `(unit == null) → trả về sớm` |
| [H06720 WaterCalculationMethod.toLegacyMode](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L68) | [H09122 UtilityModuleService.saveWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L402)<br>[H09137 UtilityModuleService.buildWaterRow](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1177) | — | `RoomUtilityReading.WaterMode` | — | — | — |
| [H06721 WaterCalculationMethod.fromLegacyMode](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L82) | [H09126 UtilityModuleService.history](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L740)<br>[H09137 UtilityModuleService.buildWaterRow](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1177) | `mode · RoomUtilityReading.WaterMode` | `WaterCalculationMethod` | — | — | `(mode == null) → trả về sớm` |

## [src/main/java/org/hlrcs/entity/RoomUtilityReading.java](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06738 RoomUtilityReading.effectiveElectricityStatus](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L126) | — | — | `ReadingStatus` | — | — | `(electricityStatus != null) → trả về sớm` |
| [H06739 RoomUtilityReading.effectiveWaterStatus](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L135) | — | — | `ReadingStatus` | — | — | `(waterStatus != null) → trả về sớm` |
| [H06740 RoomUtilityReading.effectiveElectricityReadOn](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L144) | — | — | `LocalDate` | — | — | — |
| [H06741 RoomUtilityReading.effectiveWaterReadOn](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L152) | — | — | `LocalDate` | — | — | — |
| [H06742 RoomUtilityReading.effectiveElectricityConsumption](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L161) | — | — | `BigDecimal` | — | — | `(electricityConsumption != null) → trả về sớm` · `(electricityStart != null && electricityEnd != null) → trả về sớm` |
| [H06743 RoomUtilityReading.effectiveWaterConsumption](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L172) | — | — | `BigDecimal` | — | — | `(waterConsumption != null) → trả về sớm` · `(waterMode == WaterMode.METER && waterStart != null && waterEnd != null) → trả về sớm` |

## [src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java](../../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07151 PropertyUtilityConfigRepository.findByPropertyIdAndOwnerIdOrderByEffectiveFromDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L26) | [H08452 PropertyUtilityConfigService.saveConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L129)<br>[H08453 PropertyUtilityConfigService.buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L210) | `propertyId · Integer` · `ownerId · Integer` | `List<PropertyUtilityConfig>` | — | — | — |
| [H07152 PropertyUtilityConfigRepository.findByPropertyIdAndOwnerIdAndEffectiveFrom](../../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L33) | [H08452 PropertyUtilityConfigService.saveConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L129) | `propertyId · Integer` · `ownerId · Integer` · `effectiveFrom · LocalDate` | `Optional<PropertyUtilityConfig>` | — | — | — |
| [H07153 PropertyUtilityConfigRepository.findFirstByPropertyIdAndOwnerIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L39) | — | `propertyId · Integer` · `ownerId · Integer` · `billingMonth · LocalDate` | `Optional<PropertyUtilityConfig>` | — | — | — |

## [src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java](../../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07330 RoomUtilityMeterBaselineRepository.findByOwnerIdAndRoomIdInAndUtilityTypeOrderByEffectiveDateDescIdDesc](../../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L26) | [H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803) | `ownerId · Integer` · `roomIds · Collection<Integer>` · `utilityType · UtilityType` | `List<RoomUtilityMeterBaseline>` | — | — | — |
| [H07331 RoomUtilityMeterBaselineRepository.findByOwnerIdAndRoomIdAndUtilityTypeOrderByEffectiveDateDescIdDesc](../../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L35) | [H09126 UtilityModuleService.history](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L740) | `ownerId · Integer` · `roomId · Integer` · `utilityType · UtilityType` | `List<RoomUtilityMeterBaseline>` | — | — | — |
| [H07332 RoomUtilityMeterBaselineRepository.findByOwnerIdAndPropertyIdAndUtilityTypeOrderByEffectiveDateDescIdDesc](../../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L44) | [H09126 UtilityModuleService.history](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L740) | `ownerId · Integer` · `propertyId · Integer` · `utilityType · UtilityType` | `List<RoomUtilityMeterBaseline>` | — | — | — |

## [src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07333 RoomUtilityReadingRepository.findByOwnerIdAndRoomIdInAndBillingMonthBetween](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L26) | [H07661 BillingNotificationService.notifyUtilityReadings](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L559)<br>[H08453 PropertyUtilityConfigService.buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L210) | `ownerId · Integer` · `roomIds · Collection<Integer>` · `first · LocalDate` · `last · LocalDate` | `List<RoomUtilityReading>` | — | — | — |
| [H07334 RoomUtilityReadingRepository.findByOwnerIdAndRoomIdInOrderByBillingMonthDescIdDesc](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L33) | — | `ownerId · Integer` · `roomIds · Collection<Integer>` | `List<RoomUtilityReading>` | — | — | — |
| [H07335 RoomUtilityReadingRepository.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L41) | [H08626 RentalContractService.electricityHandoverHint](../../src/main/java/org/hlrcs/service/RentalContractService.java#L272) | `ownerId · Integer` · `roomId · Integer` | `List<RoomUtilityReading>` | — | — | — |
| [H07336 RoomUtilityReadingRepository.findOutsideWindow](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L49) | — | `tenancyIds · Collection<Long>` · `first · LocalDate` · `last · LocalDate` | `List<RoomUtilityReading>` | — | — | — |
| [H07337 RoomUtilityReadingRepository.existsByTenancyIdAndReadOnAfter](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L64) | [H08887 RoomTenancyService.close](../../src/main/java/org/hlrcs/service/RoomTenancyService.java#L353) | `tenancyId · Long` · `date · LocalDate` | `boolean` | — | — | — |
| [H07338 RoomUtilityReadingRepository.existsByTenancyId](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L71) | [H08880 RoomTenancyService.canReviewSheetHistory](../../src/main/java/org/hlrcs/service/RoomTenancyService.java#L197)<br>[H08885 RoomTenancyService.syncDates](../../src/main/java/org/hlrcs/service/RoomTenancyService.java#L317) | `tenancyId · Long` | `boolean` | — | — | — |

## [src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08449 PropertyUtilityConfigService.getConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L89) | [H06482 UtilityModuleController.getConfig](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L41) | `propertyId · Integer` · `monthParam · String` | `ConfigView` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08453 PropertyUtilityConfigService.buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L210) | — | — |
| [H08450 PropertyUtilityConfigService.activeConfigSummary](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L101) | — | `propertyId · Integer` · `ownerId · Integer` · `month · YearMonth` | `ConfigItem` | [H08451 PropertyUtilityConfigService.resolveForMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L113) | — | — |
| [H08451 PropertyUtilityConfigService.resolveForMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L113) | [H08450 PropertyUtilityConfigService.activeConfigSummary](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L101)<br>[H08452 PropertyUtilityConfigService.saveConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L129)<br>[H08453 PropertyUtilityConfigService.buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L210)<br>[H08626 RentalContractService.electricityHandoverHint](../../src/main/java/org/hlrcs/service/RentalContractService.java#L272)<br>[H08657 RentalContractService.requireInitialElectricityIfMetered](../../src/main/java/org/hlrcs/service/RentalContractService.java#L1148)<br>[H08658 RentalContractService.requireInitialWaterIfMetered](../../src/main/java/org/hlrcs/service/RentalContractService.java#L1173)<br>[H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803) | `propertyId · Integer` · `ownerId · Integer` · `month · YearMonth` | `Optional<PropertyUtilityConfig>` | — | — | — |
| [H08452 PropertyUtilityConfigService.saveConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L129) | [H06483 UtilityModuleController.saveConfig](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L58) | `request · UtilityModuleRequest.ConfigSave` | `ConfigView` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08456 PropertyUtilityConfigService.ownedProperty](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L298)<br>[H08457 PropertyUtilityConfigService.editable](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L310)<br>[H08458 PropertyUtilityConfigService.parseMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L323)<br>[H08451 PropertyUtilityConfigService.resolveForMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L113)<br>[H07152 PropertyUtilityConfigRepository.findByPropertyIdAndOwnerIdAndEffectiveFrom](../../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L33)<br>[H07151 PropertyUtilityConfigRepository.findByPropertyIdAndOwnerIdOrderByEffectiveFromDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L26)<br>[H08453 PropertyUtilityConfigService.buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L210) | `property_utility_configs` | `(!editable(property)) → dừng bằng ngoại lệ` · `(effectiveMonth.isBefore(currentMonth)) → dừng bằng ngoại lệ` · `(!updatingElectricity && !updatingWater) → dừng bằng ngoại lệ` · `(updatingWater && (request.waterCalculationMethod() == null &#124;&#124; request.waterUnitPrice() == null)) → dừng bằng ngoại lệ` · `AppException, BadRequestException` |
| [H08453 PropertyUtilityConfigService.buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L210) | [H08449 PropertyUtilityConfigService.getConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L89)<br>[H08452 PropertyUtilityConfigService.saveConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L129) | `propertyId · Integer` · `monthParam · String` · `ownerId · Integer` | `ConfigView` | [H08456 PropertyUtilityConfigService.ownedProperty](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L298)<br>[H08458 PropertyUtilityConfigService.parseMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L323)<br>[H07285 RoomRepository.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L162)<br>[H07333 RoomUtilityReadingRepository.findByOwnerIdAndRoomIdInAndBillingMonthBetween](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L26)<br>[H07151 PropertyUtilityConfigRepository.findByPropertyIdAndOwnerIdOrderByEffectiveFromDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L26)<br>[H08451 PropertyUtilityConfigService.resolveForMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L113)<br>[H08455 PropertyUtilityConfigService.toItem](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L277)<br>[H08457 PropertyUtilityConfigService.editable](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L310)<br>[H08454 PropertyUtilityConfigService.buildLegacyHint](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L257) | `rooms` · `room_utility_readings` · `property_utility_configs` | — |
| [H08454 PropertyUtilityConfigService.buildLegacyHint](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L257) | [H08453 PropertyUtilityConfigService.buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L210) | `propertyId · Integer` | `LegacyRateHint` | [H07324 RoomTypeRepository.findByProperty_PropertyId](../../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L37) | `room_types` | — |
| [H08455 PropertyUtilityConfigService.toItem](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L277) | [H08453 PropertyUtilityConfigService.buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L210) | `c · PropertyUtilityConfig` | `ConfigItem` | — | — | — |
| [H08456 PropertyUtilityConfigService.ownedProperty](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L298) | [H08452 PropertyUtilityConfigService.saveConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L129)<br>[H08453 PropertyUtilityConfigService.buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L210) | `propertyId · Integer` · `ownerId · Integer` | `Property` | — | `properties` | — |
| [H08457 PropertyUtilityConfigService.editable](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L310) | [H08452 PropertyUtilityConfigService.saveConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L129)<br>[H08453 PropertyUtilityConfigService.buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L210) | `property · Property` | `boolean` | — | — | — |
| [H08458 PropertyUtilityConfigService.parseMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L323) | [H08452 PropertyUtilityConfigService.saveConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L129)<br>[H08453 PropertyUtilityConfigService.buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L210) | `value · String` | `YearMonth` | — | — | `(ym.getYear() >= 1900 && ym.getYear() <= 9998) → trả về sớm` · `BadRequestException` |

## [src/main/java/org/hlrcs/service/RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08909 RoomUtilityService.billingPeriods](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L90) | — | `propertyId · Integer` · `period · YearMonth` · `ownerId · Integer` | `List<BillingPeriod>` | [H08912 RoomUtilityService.scope](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L200)<br>[H08917 RoomUtilityService.stored](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L336) | — | — |
| [H08910 RoomUtilityService.list](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L106) | [H06430 RoomUtilityController.list](../../src/main/java/org/hlrcs/controller/RoomUtilityController.java#L36) | `propertyId · Integer` · `month · String` | `Ledger` | [H08915 RoomUtilityService.ledger](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L286)<br>[H08912 RoomUtilityService.scope](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L200)<br>[H08927 RoomUtilityService.month](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L516)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | — | — |
| [H08911 RoomUtilityService.save](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L121) | [H06431 RoomUtilityController.save](../../src/main/java/org/hlrcs/controller/RoomUtilityController.java#L51) | `request · RoomUtilityRequest` | `Ledger` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08927 RoomUtilityService.month](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L516)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H08912 RoomUtilityService.scope](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L200)<br>[H08926 RoomUtilityService.editable](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L503)<br>[H08918 RoomUtilityService.previous](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L348)<br>[H08930 RoomUtilityService.invalid](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L546)<br>[H08917 RoomUtilityService.stored](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L336)<br>[H08892 RoomTenancyService.importContract](../../src/main/java/org/hlrcs/service/RoomTenancyService.java#L467)<br>[H08921 RoomUtilityService.fill](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L404)<br>[H08920 RoomUtilityService.sameReading](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L394)<br>[H08919 RoomUtilityService.validateContinuity](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L367)<br>[H08915 RoomUtilityService.ledger](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L286) | `users` · `room_utility_readings` | `(month.isAfter(YearMonth.from(RoomTenancyService.today()))) → dừng bằng ngoại lệ` · `(!editable(scope.property())) → dừng bằng ngoại lệ` · `(!requestedRooms.contains(existing.getRoomId())) → bỏ qua lượt này` · `(!touched.add(entry.tenancyKey())) → dừng bằng ngoại lệ` · `(target == null &#124;&#124; !target.room().getRoomId().equals(entry.roomId())) → dừng bằng ngoại lệ` · `(target.issue() != null) → dừng bằng ngoại lệ` · `(!Objects.equals(row == null ? null : row.getRevision(), entry.revision())) → dừng bằng ngoại lệ` · `BadRequestException, AppException` |
| [H08912 RoomUtilityService.scope](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L200) | [H08909 RoomUtilityService.billingPeriods](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L90)<br>[H08910 RoomUtilityService.list](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L106)<br>[H08911 RoomUtilityService.save](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L121) | `propertyId · Integer` · `month · YearMonth` · `ownerId · Integer` | `Scope` | [H07285 RoomRepository.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L162)<br>[H07304 RoomTenancyRepository.findByOwnerIdAndRoomIdIn](../../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L47)<br>[H07194 RentalContractRepository.findByOwnerIdAndRoomIdIn](../../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L133)<br>[H08875 RoomTenancyService.versions](../../src/main/java/org/hlrcs/service/RoomTenancyService.java#L95)<br>[H08913 RoomUtilityService.targets](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L241) | `properties` · `rooms` · `room_tenancies` · `rental_contracts` · `room_utility_readings` | `(inventory.isEmpty()) → trả về sớm` |
| [H08913 RoomUtilityService.targets](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L241) | [H08912 RoomUtilityService.scope](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L200) | `room · Room` · `leases · List<RoomTenancyService.Tenancy>` · `month · YearMonth` · `today · LocalDate` | `List<Target>` | [H08929 RoomUtilityService.later](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L539)<br>[H08928 RoomUtilityService.earlier](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L532)<br>[H08914 RoomUtilityService.overlaps](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L273) | — | — |
| [H08914 RoomUtilityService.overlaps](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L273) | [H08913 RoomUtilityService.targets](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L241) | `lease · RoomTenancyService.Tenancy` · `other · RoomTenancyService.Tenancy` · `from · LocalDate` · `until · LocalDate` | `boolean` | [H08929 RoomUtilityService.later](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L539)<br>[H08928 RoomUtilityService.earlier](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L532) | — | `(!start.equals(end)) → trả về sớm` |
| [H08915 RoomUtilityService.ledger](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L286) | [H08910 RoomUtilityService.list](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L106)<br>[H08911 RoomUtilityService.save](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L121) | `scope · Scope` | `Ledger` | [H08926 RoomUtilityService.editable](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L503)<br>[H08916 RoomUtilityService.row](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L300) | — | — |
| [H08916 RoomUtilityService.row](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L300) | [H08915 RoomUtilityService.ledger](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L286) | `scope · Scope` · `target · Target` | `Row` | [H08917 RoomUtilityService.stored](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L336)<br>[H08918 RoomUtilityService.previous](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L348)<br>[H08925 RoomUtilityService.waterMode](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L484)<br>[H08922 RoomUtilityService.occupants](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L447) | — | `(lease == null) → trả về sớm` |
| [H08917 RoomUtilityService.stored](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L336) | [H08909 RoomUtilityService.billingPeriods](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L90)<br>[H08911 RoomUtilityService.save](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L121)<br>[H08916 RoomUtilityService.row](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L300) | `scope · Scope` · `target · Target` | `RoomUtilityReading` | — | — | — |
| [H08918 RoomUtilityService.previous](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L348) | [H08911 RoomUtilityService.save](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L121)<br>[H08916 RoomUtilityService.row](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L300)<br>[H08919 RoomUtilityService.validateContinuity](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L367) | `scope · Scope` · `roomId · Integer` · `tenancyId · Long` · `from · LocalDate` · `current · RoomUtilityReading` | `RoomUtilityReading` | — | — | — |
| [H08919 RoomUtilityService.validateContinuity](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L367) | [H08911 RoomUtilityService.save](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L121) | `scope · Scope` · `changes · List<RoomUtilityReading>` · `labels · Map<Integer, String>` · `dependencies · Map<RoomUtilityReading, Baseline>` | `void` | [H08918 RoomUtilityService.previous](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L348)<br>[H08920 RoomUtilityService.sameReading](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L394)<br>[H08930 RoomUtilityService.invalid](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L546) | — | `(label == null) → bỏ qua lượt này` · `(prior == null &#124;&#124; !changes.contains(row) && !changes.contains(prior)) → bỏ qua lượt này` · `(!electricityMatches &#124;&#124; !waterMatches) → dừng bằng ngoại lệ` |
| [H08920 RoomUtilityService.sameReading](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L394) | [H08911 RoomUtilityService.save](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L121)<br>[H08919 RoomUtilityService.validateContinuity](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L367) | `first · BigDecimal` · `second · BigDecimal` | `boolean` | — | — | — |
| [H08921 RoomUtilityService.fill](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L404) | [H08911 RoomUtilityService.save](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L121) | `row · RoomUtilityReading` · `target · Target` · `entry · RoomUtilityRequest.Entry` | `void` | [H08930 RoomUtilityService.invalid](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L546)<br>[H08923 RoomUtilityService.usage](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L460)<br>[H08924 RoomUtilityService.amount](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L474)<br>[H08922 RoomUtilityService.occupants](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L447) | — | `(entry.readOn().isBefore(target.from()) &#124;&#124; entry.readOn().isAfter(target.limit())) → dừng bằng ngoại lệ` |
| [H08922 RoomUtilityService.occupants](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L447) | [H08916 RoomUtilityService.row](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L300)<br>[H08921 RoomUtilityService.fill](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L404) | `target · Target` · `until · LocalDate` | `int` | — | — | — |
| [H08923 RoomUtilityService.usage](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L460) | [H08921 RoomUtilityService.fill](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L404) | `start · BigDecimal` · `end · BigDecimal` · `room · String` · `meter · String` | `BigDecimal` | [H08930 RoomUtilityService.invalid](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L546) | — | `(start == null &#124;&#124; end == null) → dừng bằng ngoại lệ` · `(end.compareTo(start) < 0) → dừng bằng ngoại lệ` |
| [H08924 RoomUtilityService.amount](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L474) | [H08921 RoomUtilityService.fill](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L404) | `quantity · BigDecimal` · `rate · BigDecimal` | `BigDecimal` | — | — | — |
| [H08925 RoomUtilityService.waterMode](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L484) | [H08916 RoomUtilityService.row](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L300) | `contract · RentalContractRequest` · `type · org.hlrcs.entity.RoomType` | `WaterMode` | — | — | — |
| [H08926 RoomUtilityService.editable](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L503) | [H08911 RoomUtilityService.save](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L121)<br>[H08915 RoomUtilityService.ledger](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L286) | `property · Property` | `boolean` | — | — | — |
| [H08927 RoomUtilityService.month](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L516) | [H08910 RoomUtilityService.list](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L106)<br>[H08911 RoomUtilityService.save](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L121) | `value · String` | `YearMonth` | — | — | `(month.getYear() >= 1900 && month.getYear() <= 9998) → trả về sớm` · `BadRequestException` |
| [H08928 RoomUtilityService.earlier](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L532) | [H08913 RoomUtilityService.targets](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L241)<br>[H08914 RoomUtilityService.overlaps](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L273) | `first · LocalDate` · `second · LocalDate` | `LocalDate` | — | — | — |
| [H08929 RoomUtilityService.later](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L539) | [H08913 RoomUtilityService.targets](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L241)<br>[H08914 RoomUtilityService.overlaps](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L273) | `first · LocalDate` · `second · LocalDate` | `LocalDate` | — | — | — |
| [H08930 RoomUtilityService.invalid](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L546) | [H08911 RoomUtilityService.save](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L121)<br>[H08919 RoomUtilityService.validateContinuity](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L367)<br>[H08921 RoomUtilityService.fill](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L404)<br>[H08923 RoomUtilityService.usage](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L460) | `room · String` · `reason · String` | `BadRequestException` | — | — | — |

## [src/main/java/org/hlrcs/service/UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09118 UtilityModuleService.readingChanged](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L50) | [H09124 UtilityModuleService.finalizeCheckoutElectricityIfPossible](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L624)<br>[H09125 UtilityModuleService.finalizeCheckoutWaterIfPossible](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L678) | `row · RoomUtilityReading` | `void` | [H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | — |
| [H09119 UtilityModuleService.electricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L274) | [H06484 UtilityModuleController.electricityLedger](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L74) | `propertyId · Integer` · `monthParam · String` | `ElectricityLedger` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803)<br>[H09152 UtilityModuleService.parseMonth](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1773)<br>[H09129 UtilityModuleService.buildElectricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L929) | — | — |
| [H09120 UtilityModuleService.saveElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L291) | [H06485 UtilityModuleController.saveElectricity](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L91) | `request · UtilityModuleRequest.ElectricitySave` | `ElectricityLedger` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09152 UtilityModuleService.parseMonth](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1773)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803)<br>[H09151 UtilityModuleService.editable](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1760)<br>[H09155 UtilityModuleService.invalid](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1801)<br>[H09145 UtilityModuleService.findStored](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1683)<br>[H09130 UtilityModuleService.electricityTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1053)<br>[H09138 UtilityModuleService.resolvePreviousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1250)<br>[H09144 UtilityModuleService.materializeReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1647)<br>[H09129 UtilityModuleService.buildElectricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L929) | `users` · `room_utility_readings` | `(month.isAfter(YearMonth.from(RoomTenancyService.today()))) → dừng bằng ngoại lệ` · `(!editable(scope.property())) → dừng bằng ngoại lệ` · `(!seen.add(entry.tenancyKey())) → dừng bằng ngoại lệ` · `(target == null &#124;&#124; !target.room().getRoomId().equals(entry.roomId())) → dừng bằng ngoại lệ` · `(!….equals(target.roomState())) → dừng bằng ngoại lệ` · `(row != null && row.effectiveElectricityStatus() == ReadingStatus.FINALIZED) → dừng bằng ngoại lệ` · `(!Objects.equals(row == null ? null : row.getRevision(), entry.revision())) → dừng bằng ngoại lệ` · `(readOn.isBefore(target.from()) &#124;&#124; readOn.isAfter(target.limit())) → dừng bằng ngoại lệ` … |
| [H09121 UtilityModuleService.waterLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L385) | [H06488 UtilityModuleController.waterLedger](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L140) | `propertyId · Integer` · `monthParam · String` | `WaterLedger` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803)<br>[H09152 UtilityModuleService.parseMonth](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1773)<br>[H09136 UtilityModuleService.buildWaterLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1130) | — | — |
| [H09122 UtilityModuleService.saveWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L402) | [H06489 UtilityModuleController.saveWater](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L157) | `request · UtilityModuleRequest.WaterSave` | `WaterLedger` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09152 UtilityModuleService.parseMonth](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1773)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803)<br>[H09151 UtilityModuleService.editable](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1760)<br>[H09155 UtilityModuleService.invalid](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1801)<br>[H09145 UtilityModuleService.findStored](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1683)<br>[H09132 UtilityModuleService.waterTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1078)<br>[H09138 UtilityModuleService.resolvePreviousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1250)<br>[H09146 UtilityModuleService.countActiveOccupants](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1695)<br>[H09144 UtilityModuleService.materializeReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1647)<br>[H06720 WaterCalculationMethod.toLegacyMode](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L68)<br>[H09136 UtilityModuleService.buildWaterLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1130) | `users` · `room_utility_readings` | `(month.isAfter(YearMonth.from(RoomTenancyService.today()))) → dừng bằng ngoại lệ` · `(!editable(scope.property())) → dừng bằng ngoại lệ` · `(!seen.add(entry.tenancyKey())) → dừng bằng ngoại lệ` · `(target == null &#124;&#124; !target.room().getRoomId().equals(entry.roomId())) → dừng bằng ngoại lệ` · `(!….equals(target.roomState())) → dừng bằng ngoại lệ` · `(row != null && row.effectiveWaterStatus() == ReadingStatus.FINALIZED) → dừng bằng ngoại lệ` · `(!Objects.equals(row == null ? null : row.getRevision(), entry.revision())) → dừng bằng ngoại lệ` · `(readOn.isBefore(target.from()) &#124;&#124; readOn.isAfter(target.limit())) → dừng bằng ngoại lệ` … |
| [H09123 UtilityModuleService.recordMeterBaseline](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L523) | [H06486 UtilityModuleController.recordElectricityBaseline](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L107)<br>[H06490 UtilityModuleController.recordWaterBaseline](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L173) | `utilityType · UtilityType` · `request · UtilityModuleRequest.MeterBaselineSave` | `BaselineLogItem` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09151 UtilityModuleService.editable](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1760)<br>[H07198 RentalContractRepository.findByIdAndOwnerId](../../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L165)<br>[H08892 RoomTenancyService.importContract](../../src/main/java/org/hlrcs/service/RoomTenancyService.java#L467) | `properties` · `rooms` · `room_tenancies` · `rental_contracts` · `room_utility_meter_baselines` · `room_utility_readings` | `(!editable(property)) → dừng bằng ngoại lệ` · `(request.kind() != RoomUtilityMeterBaseline.Kind.INITIAL && (request.reason() == null &#124;&#124; request.reason().isBlank())) → dừng bằng ngoại lệ` · `(hasFinalized) → dừng bằng ngoại lệ` · `AppException, BadRequestException` |
| [H09124 UtilityModuleService.finalizeCheckoutElectricityIfPossible](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L624) | [H08116 HostRoomsService.finishLease](../../src/main/java/org/hlrcs/service/HostRoomsService.java#L164) | `room · Room` · `closedLease · RoomTenancy` · `checkoutDate · LocalDate` · `finalReading · BigDecimal` | `void` | [H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803)<br>[H09145 UtilityModuleService.findStored](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1683)<br>[H09138 UtilityModuleService.resolvePreviousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1250)<br>[H09130 UtilityModuleService.electricityTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1053)<br>[H09144 UtilityModuleService.materializeReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1647)<br>[H09118 UtilityModuleService.readingChanged](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L50) | `room_utility_readings` | `(closedLease == null &#124;&#124; finalReading == null &#124;&#124; checkoutDate == null) → trả về sớm` · `(target == null) → trả về sớm` · `(row != null && row.effectiveElectricityStatus() == ReadingStatus.FINALIZED) → trả về sớm` · `(prev.reading() == null) → trả về sớm` · `(finalReading.compareTo(prev.reading()) < 0) → dừng bằng ngoại lệ` · `(terms == null) → trả về sớm` · `BadRequestException` |
| [H09125 UtilityModuleService.finalizeCheckoutWaterIfPossible](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L678) | [H08116 HostRoomsService.finishLease](../../src/main/java/org/hlrcs/service/HostRoomsService.java#L164) | `room · Room` · `closedLease · RoomTenancy` · `checkoutDate · LocalDate` · `finalReading · BigDecimal` | `void` | [H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803)<br>[H09132 UtilityModuleService.waterTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1078)<br>[H09145 UtilityModuleService.findStored](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1683)<br>[H09138 UtilityModuleService.resolvePreviousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1250)<br>[H09144 UtilityModuleService.materializeReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1647)<br>[H09118 UtilityModuleService.readingChanged](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L50) | `room_utility_readings` | `(closedLease == null &#124;&#124; finalReading == null &#124;&#124; checkoutDate == null) → trả về sớm` · `(target == null) → trả về sớm` · `(terms == null &#124;&#124; terms.method() != WaterCalculationMethod.METER_BASED) → trả về sớm` · `(row != null && row.effectiveWaterStatus() == ReadingStatus.FINALIZED) → trả về sớm` · `(prev.reading() == null) → trả về sớm` · `(finalReading.compareTo(prev.reading()) < 0) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H09126 UtilityModuleService.history](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L740) | [H06487 UtilityModuleController.electricityHistory](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L123)<br>[H06491 UtilityModuleController.waterHistory](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L189) | `propertyId · Integer` · `roomId · Integer` · `utilityType · UtilityType` | `UtilityHistory` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07285 RoomRepository.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L162)<br>[H06721 WaterCalculationMethod.fromLegacyMode](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L82)<br>[H07331 RoomUtilityMeterBaselineRepository.findByOwnerIdAndRoomIdAndUtilityTypeOrderByEffectiveDateDescIdDesc](../../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L35)<br>[H07332 RoomUtilityMeterBaselineRepository.findByOwnerIdAndPropertyIdAndUtilityTypeOrderByEffectiveDateDescIdDesc](../../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L44) | `properties` · `rooms` · `room_utility_meter_baselines` · `room_utility_readings` | `(roomId != null && !roomNames.containsKey(roomId)) → dừng bằng ngoại lệ` · `(st == ReadingStatus.UNRECORDED) → bỏ qua lượt này` · `ResourceNotFoundException` |
| [H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803) | [H09119 UtilityModuleService.electricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L274)<br>[H09120 UtilityModuleService.saveElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L291)<br>[H09121 UtilityModuleService.waterLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L385)<br>[H09122 UtilityModuleService.saveWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L402)<br>[H09124 UtilityModuleService.finalizeCheckoutElectricityIfPossible](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L624)<br>[H09125 UtilityModuleService.finalizeCheckoutWaterIfPossible](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L678) | `propertyId · Integer` · `month · YearMonth` · `ownerId · Integer` · `utilityType · UtilityType` | `Scope` | [H07285 RoomRepository.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L162)<br>[H08451 PropertyUtilityConfigService.resolveForMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L113)<br>[H07304 RoomTenancyRepository.findByOwnerIdAndRoomIdIn](../../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L47)<br>[H07194 RentalContractRepository.findByOwnerIdAndRoomIdIn](../../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L133)<br>[H08875 RoomTenancyService.versions](../../src/main/java/org/hlrcs/service/RoomTenancyService.java#L95)<br>[H09128 UtilityModuleService.buildTargets](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L881)<br>[H07330 RoomUtilityMeterBaselineRepository.findByOwnerIdAndRoomIdInAndUtilityTypeOrderByEffectiveDateDescIdDesc](../../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L26)<br>[H07249 RoomBillRepository.findByOwnerIdAndPropertyIdAndBillingMonthOrderByRoomNumberAscIdDesc](../../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L104) | `properties` · `rooms` · `room_tenancies` · `rental_contracts` · `room_utility_meter_baselines` · `room_bills` · `room_utility_readings` | `(inventory.isEmpty()) → trả về sớm` |
| [H09128 UtilityModuleService.buildTargets](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L881) | [H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803) | `room · Room` · `leases · List<RoomTenancyService.Tenancy>` · `month · YearMonth` · `today · LocalDate` | `List<Target>` | [H09154 UtilityModuleService.later](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1794)<br>[H09153 UtilityModuleService.earlier](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1787)<br>[H09150 UtilityModuleService.overlaps](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1747) | — | — |
| [H09129 UtilityModuleService.buildElectricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L929) | [H09119 UtilityModuleService.electricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L274)<br>[H09120 UtilityModuleService.saveElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L291) | `scope · Scope` | `ElectricityLedger` | [H09151 UtilityModuleService.editable](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1760)<br>[H09149 UtilityModuleService.primaryTenantName](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1733)<br>[H09141 UtilityModuleService.formatContractCode](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1451)<br>[H09145 UtilityModuleService.findStored](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1683)<br>[H09130 UtilityModuleService.electricityTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1053)<br>[H09138 UtilityModuleService.resolvePreviousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1250) | — | — |
| [H09130 UtilityModuleService.electricityTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1053) | [H09120 UtilityModuleService.saveElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L291)<br>[H09124 UtilityModuleService.finalizeCheckoutElectricityIfPossible](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L624)<br>[H09129 UtilityModuleService.buildElectricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L929) | `scope · Scope` · `target · Target` | `ElectricityTerms` | [H09131 UtilityModuleService.resolveElectricityTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1063)<br>[H09133 UtilityModuleService.contractDetails](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1089)<br>[H09134 UtilityModuleService.contractDetails](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1100) | — | — |
| [H09131 UtilityModuleService.resolveElectricityTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1063) | [H09130 UtilityModuleService.electricityTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1053) | `details · RentalContractRequest` · `cfg · PropertyUtilityConfig` | `ElectricityTerms` | — | — | — |
| [H09132 UtilityModuleService.waterTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1078) | [H09122 UtilityModuleService.saveWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L402)<br>[H09125 UtilityModuleService.finalizeCheckoutWaterIfPossible](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L678)<br>[H09137 UtilityModuleService.buildWaterRow](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1177) | `scope · Scope` · `target · Target` | `WaterTerms` | [H09135 UtilityModuleService.resolveWaterTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1112)<br>[H09133 UtilityModuleService.contractDetails](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1089)<br>[H09134 UtilityModuleService.contractDetails](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1100) | — | — |
| [H09133 UtilityModuleService.contractDetails](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1089) | [H09130 UtilityModuleService.electricityTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1053)<br>[H09132 UtilityModuleService.waterTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1078)<br>[H09133 UtilityModuleService.contractDetails](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1089)<br>[H09139 UtilityModuleService.resolvePreviousElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1264) | `scope · Scope` · `target · Target` | `RentalContractRequest` | [H09133 UtilityModuleService.contractDetails](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1089)<br>[H09134 UtilityModuleService.contractDetails](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1100) | — | `(target.lease() == null) → trả về sớm` |
| [H09134 UtilityModuleService.contractDetails](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1100) | [H09130 UtilityModuleService.electricityTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1053)<br>[H09132 UtilityModuleService.waterTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1078)<br>[H09133 UtilityModuleService.contractDetails](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1089)<br>[H09139 UtilityModuleService.resolvePreviousElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1264) | `contract · RentalContract` | `RentalContractRequest` | [H08898 RoomTenancyService.details](../../src/main/java/org/hlrcs/service/RoomTenancyService.java#L562) | — | — |
| [H09135 UtilityModuleService.resolveWaterTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1112) | [H09132 UtilityModuleService.waterTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1078) | `details · RentalContractRequest` · `cfg · PropertyUtilityConfig` | `WaterTerms` | [H06719 WaterCalculationMethod.fromContractUnit](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L53) | — | `(method == null &#124;&#124; details.waterPrice() == null &#124;&#124; details.waterPrice().signum() < 0) → trả về sớm` · `(cfg == null &#124;&#124; cfg.getWaterCalculationMethod() == null &#124;&#124; cfg.getWaterUnitPrice() == null) → trả về sớm` |
| [H09136 UtilityModuleService.buildWaterLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1130) | [H09121 UtilityModuleService.waterLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L385)<br>[H09122 UtilityModuleService.saveWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L402) | `scope · Scope` | `WaterLedger` | [H09151 UtilityModuleService.editable](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1760)<br>[H09137 UtilityModuleService.buildWaterRow](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1177) | — | — |
| [H09137 UtilityModuleService.buildWaterRow](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1177) | [H09136 UtilityModuleService.buildWaterLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1130) | `scope · Scope` · `target · Target` | `WaterRow` | [H09141 UtilityModuleService.formatContractCode](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1451)<br>[H09146 UtilityModuleService.countActiveOccupants](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1695)<br>[H09145 UtilityModuleService.findStored](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1683)<br>[H06721 WaterCalculationMethod.fromLegacyMode](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L82)<br>[H09132 UtilityModuleService.waterTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1078)<br>[H06720 WaterCalculationMethod.toLegacyMode](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L68)<br>[H09138 UtilityModuleService.resolvePreviousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1250)<br>[H09149 UtilityModuleService.primaryTenantName](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1733)<br>[H09148 UtilityModuleService.hasMidPeriodOccupantChange](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1720)<br>[H09147 UtilityModuleService.activeOccupantNames](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1707) | — | `(lease == null) → trả về sớm` |
| [H09138 UtilityModuleService.resolvePreviousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1250) | [H09120 UtilityModuleService.saveElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L291)<br>[H09122 UtilityModuleService.saveWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L402)<br>[H09124 UtilityModuleService.finalizeCheckoutElectricityIfPossible](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L624)<br>[H09125 UtilityModuleService.finalizeCheckoutWaterIfPossible](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L678)<br>[H09129 UtilityModuleService.buildElectricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L929)<br>[H09137 UtilityModuleService.buildWaterRow](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1177) | `scope · Scope` · `target · Target` · `current · RoomUtilityReading` · `utilityType · UtilityType` | `ResolvedPrevious` | [H09139 UtilityModuleService.resolvePreviousElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1264)<br>[H09142 UtilityModuleService.resolvePreviousWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1466) | — | `(utilityType == UtilityType.ELECTRICITY) → trả về sớm` |
| [H09139 UtilityModuleService.resolvePreviousElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1264) | [H09138 UtilityModuleService.resolvePreviousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1250) | `scope · Scope` · `target · Target` · `current · RoomUtilityReading` | `ResolvedPrevious` | [H09141 UtilityModuleService.formatContractCode](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1451)<br>[H09133 UtilityModuleService.contractDetails](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1089)<br>[H09134 UtilityModuleService.contractDetails](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1100)<br>[H09140 UtilityModuleService.findPreviousTenantFinalElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1420) | — | `(latestReplacement != null && (priorDate == null &#124;&#124; !latestReplacement.getEffectiveDate().isBefore(priorDate))) → trả về sớm` · `(b.getTenancyId() != null) → trả về sớm` |
| [H09140 UtilityModuleService.findPreviousTenantFinalElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1420) | [H09139 UtilityModuleService.resolvePreviousElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1264) | `scope · Scope` · `roomId · Integer` · `currentTenancyId · Long` · `currentLeaseStart · LocalDate` | `BigDecimal` | — | `room_utility_readings` | `(prevClosed == null) → trả về sớm` · `(prevClosed.getFinalElectricityReading() != null) → trả về sớm` · `(fromScope != null) → trả về sớm` |
| [H09141 UtilityModuleService.formatContractCode](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1451) | [H09129 UtilityModuleService.buildElectricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L929)<br>[H09137 UtilityModuleService.buildWaterRow](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1177)<br>[H09139 UtilityModuleService.resolvePreviousElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1264)<br>[H09142 UtilityModuleService.resolvePreviousWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1466) | `contract · RentalContract` | `String` | — | — | `(contract == null) → trả về sớm` · `(contract.getContractNumber() != null && !contract.getContractNumber().isBlank()) → trả về sớm` |
| [H09142 UtilityModuleService.resolvePreviousWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1466) | [H09138 UtilityModuleService.resolvePreviousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1250) | `scope · Scope` · `target · Target` · `current · RoomUtilityReading` | `ResolvedPrevious` | [H09141 UtilityModuleService.formatContractCode](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1451)<br>[H09143 UtilityModuleService.findPreviousTenantFinalWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1611) | — | `(latestReplacement != null && (priorDate == null &#124;&#124; !latestReplacement.getEffectiveDate().isBefore(priorDate))) → trả về sớm` · `(b.getTenancyId() != null) → trả về sớm` |
| [H09143 UtilityModuleService.findPreviousTenantFinalWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1611) | [H09142 UtilityModuleService.resolvePreviousWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1466) | `scope · Scope` · `roomId · Integer` · `currentTenancyId · Long` · `currentLeaseStart · LocalDate` | `BigDecimal` | — | `room_utility_readings` | `(prevClosed == null) → trả về sớm` · `(prevClosed.getFinalWaterReading() != null) → trả về sớm` · `(fromScope != null) → trả về sớm` |
| [H09144 UtilityModuleService.materializeReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1647) | [H09120 UtilityModuleService.saveElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L291)<br>[H09122 UtilityModuleService.saveWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L402)<br>[H09124 UtilityModuleService.finalizeCheckoutElectricityIfPossible](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L624)<br>[H09125 UtilityModuleService.finalizeCheckoutWaterIfPossible](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L678) | `scope · Scope` · `target · Target` · `ownerId · Integer` · `month · YearMonth` · `readOn · LocalDate` | `RoomUtilityReading` | [H08892 RoomTenancyService.importContract](../../src/main/java/org/hlrcs/service/RoomTenancyService.java#L467) | — | — |
| [H09145 UtilityModuleService.findStored](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1683) | [H09120 UtilityModuleService.saveElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L291)<br>[H09122 UtilityModuleService.saveWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L402)<br>[H09124 UtilityModuleService.finalizeCheckoutElectricityIfPossible](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L624)<br>[H09125 UtilityModuleService.finalizeCheckoutWaterIfPossible](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L678)<br>[H09129 UtilityModuleService.buildElectricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L929)<br>[H09137 UtilityModuleService.buildWaterRow](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1177) | `scope · Scope` · `target · Target` | `RoomUtilityReading` | — | — | — |
| [H09146 UtilityModuleService.countActiveOccupants](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1695) | [H09122 UtilityModuleService.saveWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L402)<br>[H09137 UtilityModuleService.buildWaterRow](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1177) | `target · Target` · `until · LocalDate` | `int` | — | — | — |
| [H09147 UtilityModuleService.activeOccupantNames](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1707) | [H09137 UtilityModuleService.buildWaterRow](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1177) | `target · Target` · `until · LocalDate` | `List<String>` | — | — | — |
| [H09148 UtilityModuleService.hasMidPeriodOccupantChange](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1720) | [H09137 UtilityModuleService.buildWaterRow](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1177) | `target · Target` | `boolean` | — | — | — |
| [H09149 UtilityModuleService.primaryTenantName](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1733) | [H09129 UtilityModuleService.buildElectricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L929)<br>[H09137 UtilityModuleService.buildWaterRow](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1177) | `lease · RoomTenancyService.Tenancy` | `String` | — | — | — |
| [H09150 UtilityModuleService.overlaps](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1747) | [H09128 UtilityModuleService.buildTargets](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L881) | `lease · RoomTenancyService.Tenancy` · `other · RoomTenancyService.Tenancy` · `from · LocalDate` · `until · LocalDate` | `boolean` | [H09154 UtilityModuleService.later](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1794)<br>[H09153 UtilityModuleService.earlier](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1787) | — | `(!start.equals(end)) → trả về sớm` |
| [H09151 UtilityModuleService.editable](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1760) | [H09120 UtilityModuleService.saveElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L291)<br>[H09122 UtilityModuleService.saveWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L402)<br>[H09123 UtilityModuleService.recordMeterBaseline](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L523)<br>[H09129 UtilityModuleService.buildElectricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L929)<br>[H09136 UtilityModuleService.buildWaterLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1130) | `property · Property` | `boolean` | — | — | — |
| [H09152 UtilityModuleService.parseMonth](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1773) | [H09119 UtilityModuleService.electricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L274)<br>[H09120 UtilityModuleService.saveElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L291)<br>[H09121 UtilityModuleService.waterLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L385)<br>[H09122 UtilityModuleService.saveWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L402) | `value · String` | `YearMonth` | — | — | `(ym.getYear() >= 1900 && ym.getYear() <= 9998) → trả về sớm` · `BadRequestException` |
| [H09153 UtilityModuleService.earlier](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1787) | [H09128 UtilityModuleService.buildTargets](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L881)<br>[H09150 UtilityModuleService.overlaps](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1747) | `first · LocalDate` · `second · LocalDate` | `LocalDate` | — | — | — |
| [H09154 UtilityModuleService.later](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1794) | [H09128 UtilityModuleService.buildTargets](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L881)<br>[H09150 UtilityModuleService.overlaps](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1747) | `first · LocalDate` · `second · LocalDate` | `LocalDate` | — | — | — |
| [H09155 UtilityModuleService.invalid](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1801) | [H09120 UtilityModuleService.saveElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L291)<br>[H09122 UtilityModuleService.saveWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L402) | `room · String` · `reason · String` | `BadRequestException` | — | — | — |

## [src/test/java/org/hlrcs/UtilityModuleSeparationTests.java](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10117 UtilityModuleSeparationTests.host](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L61) | [H10119 UtilityModuleSeparationTests.electricityUsesContractRateAndHandoverForEachRoomWithoutPropertySettings](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L87)<br>[H10120 UtilityModuleSeparationTests.waterUsesEachContractWithoutPropertySettingsAndKeepsFinalizedAmounts](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L173)<br>[H10121 UtilityModuleSeparationTests.fullSeparatedElectricityWaterConfigAndIndependentBillingLifecycle](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L255)<br>[H10122 UtilityModuleSeparationTests.independentElectricityAndWaterSettingsPlusMinimumWaterCubicMeters](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L421) | — | `User` | — | `users` | — |
| [H10118 UtilityModuleSeparationTests.call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L77) | [H10119 UtilityModuleSeparationTests.electricityUsesContractRateAndHandoverForEachRoomWithoutPropertySettings](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L87)<br>[H10120 UtilityModuleSeparationTests.waterUsesEachContractWithoutPropertySettingsAndKeepsFinalizedAmounts](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L173)<br>[H10121 UtilityModuleSeparationTests.fullSeparatedElectricityWaterConfigAndIndependentBillingLifecycle](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L255)<br>[H10122 UtilityModuleSeparationTests.independentElectricityAndWaterSettingsPlusMinimumWaterCubicMeters](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L421) | `token · String` · `method · String` · `path · String` · `body · Object` | `HttpResponse<String>` | — | — | — |
| [H10119 UtilityModuleSeparationTests.electricityUsesContractRateAndHandoverForEachRoomWithoutPropertySettings](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L87) | — | — | `void` | [H10117 UtilityModuleSeparationTests.host](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L61)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59)<br>[H10118 UtilityModuleSeparationTests.call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L77) | `properties` · `room_types` · `rooms` · `rental_contracts` · `room_tenancies` | — |
| [H10120 UtilityModuleSeparationTests.waterUsesEachContractWithoutPropertySettingsAndKeepsFinalizedAmounts](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L173) | — | — | `void` | [H10117 UtilityModuleSeparationTests.host](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L61)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59)<br>[H10118 UtilityModuleSeparationTests.call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L77) | `properties` · `room_types` · `rooms` · `rental_contracts` · `room_tenancies` | — |
| [H10121 UtilityModuleSeparationTests.fullSeparatedElectricityWaterConfigAndIndependentBillingLifecycle](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L255) | — | — | `void` | [H10117 UtilityModuleSeparationTests.host](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L61)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59)<br>[H10118 UtilityModuleSeparationTests.call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L77) | `properties` · `room_types` · `rooms` · `room_tenancies` | — |
| [H10122 UtilityModuleSeparationTests.independentElectricityAndWaterSettingsPlusMinimumWaterCubicMeters](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L421) | — | — | `void` | [H10117 UtilityModuleSeparationTests.host](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L61)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59)<br>[H10118 UtilityModuleSeparationTests.call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L77) | `properties` · `room_types` · `rooms` · `room_tenancies` | — |

## Nhánh if và lệnh trong thân hàm

Mở dòng nguồn để xem đủ hai vế nếu biểu thức bị rút gọn. Mỗi dòng chỉ gắn vào hàm bao gần nhất tìm được.

| Mã | Hàm | Biểu thức điều kiện | Nhánh đầu | Có nhánh thay thế |
| --- | --- | --- | --- | --- |
| [I00656](../../frontend/scripts/check-room-utilities.cjs#L23) | — | `msg.type() === …` | `ExpressionStatement` | Không |
| [I00657](../../frontend/scripts/check-room-utilities.cjs#L106) | — | `p === …` | `BlockStatement` | Không |
| [I00658](../../frontend/scripts/check-room-utilities.cjs#L109) | — | `p === …` | `BlockStatement` | Không |
| [I00659](../../frontend/scripts/check-room-utilities.cjs#L112) | — | `p === … && req.method() === …` | `BlockStatement` | Không |
| [I00660](../../frontend/scripts/check-room-utilities.cjs#L114) | — | `month === …` | `ReturnStatement` | Không |
| [I00661](../../frontend/scripts/check-room-utilities.cjs#L120) | — | `p === … && req.method() === …` | `BlockStatement` | Không |
| [I00662](../../frontend/scripts/check-room-utilities.cjs#L125) | — | `!entry` | `ReturnStatement` | Không |
| [I00663](../../frontend/scripts/check-room-utilities.cjs#L129) | — | `entry.waterMode === …` | `BlockStatement` | Có |
| [I00664](../../frontend/scripts/check-room-utilities.cjs#L131) | — | `entry.waterMode === …` | `BlockStatement` | Không |
| [I00665](../../frontend/scripts/check-room-utilities.cjs#L166) | — | `width === 1440` | `BlockStatement` | Không |
| [I00666](../../frontend/scripts/check-room-utilities.cjs#L219) | — | `[1440, 1366, 768, 375].includes(width)` | `BlockStatement` | Không |
| [I00667](../../frontend/scripts/check-room-utilities.cjs#L256) | — | `width === 1440` | `BlockStatement` | Không |
| [I00668](../../frontend/scripts/check-room-utilities.cjs#L268) | — | `p` | `BlockStatement` | Không |
| [I01770](../../frontend/src/components/RoomUtilitiesPage.jsx#L149) | `H00961` | `!edited` | `ExpressionStatement` | Không |
| [I01771](../../frontend/src/components/RoomUtilitiesPage.jsx#L168) | `H00961` | `showAllErrors` | `ReturnStatement` | Không |
| [I01772](../../frontend/src/components/RoomUtilitiesPage.jsx#L171) | `H00961` | `touchedFields[key]` | `ReturnStatement` | Không |
| [I01773](../../frontend/src/components/RoomUtilitiesPage.jsx#L182) | `H00961` | `row.issue &#124;&#124; hasVisibleErrors` | `BlockStatement` | Có |
| [I01774](../../frontend/src/components/RoomUtilitiesPage.jsx#L185) | `H00961` | `edited` | `BlockStatement` | Có |
| [I01775](../../frontend/src/components/RoomUtilitiesPage.jsx#L188) | `H00961` | `isFinalRow` | `BlockStatement` | Không |
| [I01776](../../frontend/src/components/RoomUtilitiesPage.jsx#L482) | `H00966` | `Object.keys(edits).length` | `BlockStatement` | Không |
| [I01777](../../frontend/src/components/RoomUtilitiesPage.jsx#L523) | `H00966` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01778](../../frontend/src/components/RoomUtilitiesPage.jsx#L526) | `H00966` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01779](../../frontend/src/components/RoomUtilitiesPage.jsx#L553) | `H00966` | `!hasEdits` | `ReturnStatement` | Không |
| [I01780](../../frontend/src/components/RoomUtilitiesPage.jsx#L594) | `H00966` | `floor && formatFloorHeading(row.floor) !== floor` | `ReturnStatement` | Không |
| [I01781](../../frontend/src/components/RoomUtilitiesPage.jsx#L595) | `H00966` | `roomFilter && String(row.roomId) !== roomFilter` | `ReturnStatement` | Không |
| [I01782](../../frontend/src/components/RoomUtilitiesPage.jsx#L596) | `H00966` | `needsWork && !row.issue && isUtilityRowFinal(row)` | `ReturnStatement` | Không |
| [I01783](../../frontend/src/components/RoomUtilitiesPage.jsx#L597) | `H00966` | `q` | `BlockStatement` | Không |
| [I01784](../../frontend/src/components/RoomUtilitiesPage.jsx#L600) | `H00966` | `!roomMatch && !tenantMatch` | `ReturnStatement` | Không |
| [I01785](../../frontend/src/components/RoomUtilitiesPage.jsx#L627) | `H00966` | `value === null &#124;&#124; value === undefined &#124;&#124; value === … &#124;&#124; value === false` | `BlockStatement` | Có |
| [I01786](../../frontend/src/components/RoomUtilitiesPage.jsx#L649) | `H00966` | `!hasEdits` | `BlockStatement` | Không |
| [I01787](../../frontend/src/components/RoomUtilitiesPage.jsx#L680) | `H00977` | `String(nextPropertyId) === String(propertyId)` | `ReturnStatement` | Không |
| [I01788](../../frontend/src/components/RoomUtilitiesPage.jsx#L695) | `H00978` | `!nextMonth &#124;&#124; nextMonth === month` | `ReturnStatement` | Không |
| [I01789](../../frontend/src/components/RoomUtilitiesPage.jsx#L698) | `H00978` | `floor` | `ExpressionStatement` | Không |
| [I01790](../../frontend/src/components/RoomUtilitiesPage.jsx#L699) | `H00978` | `roomFilter` | `ExpressionStatement` | Không |
| [I01791](../../frontend/src/components/RoomUtilitiesPage.jsx#L730) | `H00981` | `!hasEdits &#124;&#124; pending` | `ReturnStatement` | Không |
| [I01792](../../frontend/src/components/RoomUtilitiesPage.jsx#L784) | `H00966` | `event.key !== …` | `ReturnStatement` | Không |
| [I01793](../../frontend/src/components/RoomUtilitiesPage.jsx#L786) | `H00966` | `!container` | `ReturnStatement` | Không |
| [I01794](../../frontend/src/components/RoomUtilitiesPage.jsx#L789) | `H00966` | `idx < 0` | `ReturnStatement` | Không |
| [I01795](../../frontend/src/components/RoomUtilitiesPage.jsx#L793) | `H00966` | `target` | `BlockStatement` | Không |
| [I01796](../../frontend/src/components/RoomUtilitiesPage.jsx#L795) | `H00966` | `target.tagName === … && target.type !== …` | `BlockStatement` | Không |
| [I01797](../../frontend/src/components/RoomUtilitiesPage.jsx#L811) | `H00986` | `!firstInvalid` | `ReturnStatement` | Không |
| [I01798](../../frontend/src/components/RoomUtilitiesPage.jsx#L813) | `H00986` | `isHidden` | `BlockStatement` | Không |
| [I01799](../../frontend/src/components/RoomUtilitiesPage.jsx#L819) | `H00986` | `targetIdx >= 0` | `BlockStatement` | Không |
| [I01800](../../frontend/src/components/RoomUtilitiesPage.jsx#L851) | `H00988` | `requestRef.current &#124;&#124; pending &#124;&#124; !ledger?.editable` | `ReturnStatement` | Không |
| [I01801](../../frontend/src/components/RoomUtilitiesPage.jsx#L854) | `H00988` | `batch.validItems.length === 0` | `BlockStatement` | Không |
| [I01802](../../frontend/src/components/RoomUtilitiesPage.jsx#L855) | `H00988` | `batch.invalidItems.length > 0` | `BlockStatement` | Không |
| [I01803](../../frontend/src/components/RoomUtilitiesPage.jsx#L881) | `H00988` | `controller.signal.aborted` | `ReturnStatement` | Không |
| [I01804](../../frontend/src/components/RoomUtilitiesPage.jsx#L888) | `H00988` | `remainingInvalidCount === 0` | `ExpressionStatement` | Không |
| [I01805](../../frontend/src/components/RoomUtilitiesPage.jsx#L901) | `H00988` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I01806](../../frontend/src/components/RoomUtilitiesPage.jsx#L905) | `H00988` | `requestRef.current === controller` | `ExpressionStatement` | Không |
| [I01807](../../frontend/src/components/RoomUtilitiesPage.jsx#L906) | `H00988` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I03156](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L34) | `H01855` | `value === null &#124;&#124; value === undefined &#124;&#124; value === …` | `ReturnStatement` | Không |
| [I03157](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L74) | `H01856` | `event.key !== …` | `ReturnStatement` | Không |
| [I03158](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L76) | `H01856` | `!container` | `ReturnStatement` | Không |
| [I03159](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L79) | `H01856` | `idx < 0` | `ReturnStatement` | Không |
| [I03160](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L83) | `H01856` | `next` | `BlockStatement` | Không |
| [I03161](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L99) | `H01856` | `!values &#124;&#124; !onBulkPaste` | `ReturnStatement` | Không |
| [I03162](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L105) | `H01856` | `editable && (r.status === … &#124;&#124; r.status === …)` | `BlockStatement` | Không |
| [I03163](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L109) | `H01856` | `targetKeys.length > 0` | `BlockStatement` | Không |
| [I03164](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L129) | `H01856` | `el` | `ExpressionStatement` | Không |
| [I03165](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L54) | `H01860` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I03166](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L57) | `H01860` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I03167](../../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx#L62) | `H01862` | `!effectiveDate` | `BlockStatement` | Không |
| [I03168](../../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx#L66) | `H01862` | `!METER_SYNTAX.test(cleanNew)` | `BlockStatement` | Không |
| [I03169](../../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx#L70) | `H01862` | `kind === … && cleanOld && !METER_SYNTAX.test(cleanOld)` | `BlockStatement` | Không |
| [I03170](../../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx#L74) | `H01862` | `kind !== … && !reason.trim()` | `BlockStatement` | Không |
| [I03171](../../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx#L124) | `H01861` | `reason === … &#124;&#124; reason === …` | `ExpressionStatement` | Không |
| [I03172](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L49) | `H01864` | `busy &#124;&#124; finalizedRows.length === 0` | `ReturnStatement` | Không |
| [I03173](../../frontend/src/components/utilities/UtilitySaveFooter.jsx#L34) | `H01867` | `!showFooter` | `ReturnStatement` | Không |
| [I03174](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L51) | `H01872` | `el` | `ExpressionStatement` | Không |
| [I03175](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L34) | `H01873` | `value === null &#124;&#124; value === undefined &#124;&#124; value === …` | `ReturnStatement` | Không |
| [I03176](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L74) | `H01874` | `event.key !== …` | `ReturnStatement` | Không |
| [I03177](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L76) | `H01874` | `!container` | `ReturnStatement` | Không |
| [I03178](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L79) | `H01874` | `idx < 0` | `ReturnStatement` | Không |
| [I03179](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L83) | `H01874` | `next` | `BlockStatement` | Không |
| [I03180](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L99) | `H01874` | `!values &#124;&#124; !onBulkPaste` | `ReturnStatement` | Không |
| [I03181](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L105) | `H01874` | `editable && (r.status === … &#124;&#124; r.status === …)` | `BlockStatement` | Không |
| [I03182](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L109) | `H01874` | `targetKeys.length > 0` | `BlockStatement` | Không |
| [I03183](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L128) | `H01874` | `el` | `ExpressionStatement` | Không |
| [I03184](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L51) | `H01877` | `el` | `ExpressionStatement` | Không |
| [I03542](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L48) | `H02097` | `!/^\d{4}-\d{2}$/.test(ym &#124;&#124; …)` | `ReturnStatement` | Không |
| [I03543](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L114) | `H02098` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03544](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L119) | `H02098` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03545](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L133) | `H02098` | `!list.length` | `ReturnStatement` | Không |
| [I03546](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L146) | `H02098` | `activePropertyId` | `BlockStatement` | Không |
| [I03547](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L153) | `H02098` | `!activePropertyId` | `ReturnStatement` | Không |
| [I03548](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L161) | `H02098` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03549](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L163) | `H02098` | `initialRoomId` | `BlockStatement` | Không |
| [I03550](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L165) | `H02098` | `match` | `ExpressionStatement` | Không |
| [I03551](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L170) | `H02098` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03552](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L185) | `H02098` | `stats.dirty === 0` | `ReturnStatement` | Không |
| [I03553](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L216) | `H02098` | `floor && (row.floor &#124;&#124; …) !== floor` | `ReturnStatement` | Không |
| [I03554](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L217) | `H02098` | `statusFilter !== …` | `BlockStatement` | Không |
| [I03555](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L218) | `H02098` | `statusFilter === …` | `BlockStatement` | Có |
| [I03556](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L219) | `H02098` | `![…, …, …].includes(ev.effectiveStatus)` | `ReturnStatement` | Không |
| [I03557](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L220) | `H02098` | `statusFilter === …` | `BlockStatement` | Có |
| [I03558](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L221) | `H02098` | `![…, …].includes(ev.effectiveStatus)` | `ReturnStatement` | Không |
| [I03559](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L222) | `H02098` | `ev.effectiveStatus !== statusFilter` | `BlockStatement` | Không |
| [I03560](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L226) | `H02098` | `q` | `BlockStatement` | Không |
| [I03561](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L228) | `H02098` | `!hay.includes(q)` | `ReturnStatement` | Không |
| [I03562](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L244) | `H02098` | `stats.dirty === 0` | `BlockStatement` | Không |
| [I03563](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L275) | `H02106` | `String(nextId) === String(activePropertyId)` | `ReturnStatement` | Không |
| [I03564](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L294) | `H02107` | `!nextMonth &#124;&#124; nextMonth === month` | `ReturnStatement` | Không |
| [I03565](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L297) | `H02107` | `activePropertyId` | `ExpressionStatement` | Không |
| [I03566](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L315) | `H02098` | `String(value).trim() !== …` | `BlockStatement` | Có |
| [I03567](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L359) | `H02098` | `next.has(key)` | `ExpressionStatement` | Có |
| [I03568](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L389) | `H02098` | `!selectedKeys.has(key)` | `ContinueStatement` | Không |
| [I03569](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L391) | `H02098` | `ev.amount != null` | `ExpressionStatement` | Không |
| [I03570](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L407) | `H02098` | `[…, …, …, …].includes(row.status)` | `ContinueStatement` | Không |
| [I03571](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L410) | `H02098` | `!ev.valid &#124;&#124; ev.raw === …` | `ContinueStatement` | Không |
| [I03572](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L411) | `H02098` | `!includeSavedUnchanged && !ev.dirty` | `ContinueStatement` | Không |
| [I03573](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L443) | `H02114` | `saving &#124;&#124; !ledger?.editable` | `ReturnStatement` | Không |
| [I03574](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L445) | `H02114` | `entries.length === 0` | `BlockStatement` | Không |
| [I03575](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L458) | `H02114` | `controller.signal.aborted` | `ReturnStatement` | Không |
| [I03576](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L474) | `H02114` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03577](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L478) | `H02114` | `saveAbortRef.current === controller` | `ExpressionStatement` | Không |
| [I03578](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L479) | `H02114` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I03579](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L491) | `H02115` | `entries.length === 0` | `ReturnStatement` | Không |
| [I03580](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L531) | `H02098` | `propsState.loading` | `BlockStatement` | Không |
| [I03581](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L541) | `H02098` | `propsState.error` | `BlockStatement` | Không |
| [I03582](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L551) | `H02098` | `!activeProperty` | `BlockStatement` | Không |
| [I03583](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L747) | `H02098` | `res.sentCount > 0` | `BlockStatement` | Không |
| [I03584](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L74) | `H02118` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03585](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L79) | `H02118` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03586](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L93) | `H02118` | `!list.length` | `ReturnStatement` | Không |
| [I03587](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L106) | `H02118` | `activePropertyId` | `BlockStatement` | Không |
| [I03588](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L113) | `H02118` | `!activePropertyId` | `ReturnStatement` | Không |
| [I03589](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L119) | `H02118` | `controller.signal.aborted` | `ReturnStatement` | Không |
| [I03590](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L133) | `H02118` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03591](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L151) | `H02120` | `!/^\d{1,9}$/.test(String(electricityPrice).trim())` | `BlockStatement` | Không |
| [I03592](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L154) | `H02120` | `!effectiveFromMonth` | `BlockStatement` | Có |
| [I03593](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L156) | `H02120` | `configData?.currentMonth && effectiveFromMonth < configData.currentMonth` | `BlockStatement` | Không |
| [I03594](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L173) | `H02121` | `saving &#124;&#124; !configData?.editable` | `ReturnStatement` | Không |
| [I03595](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L174) | `H02121` | `!validate()` | `ReturnStatement` | Không |
| [I03596](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L205) | `H02118` | `propsState.loading` | `BlockStatement` | Không |
| [I03597](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L214) | `H02118` | `propsState.error` | `BlockStatement` | Không |
| [I03598](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L224) | `H02118` | `!activeProperty` | `BlockStatement` | Không |
| [I03744](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L83) | `H02284` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03745](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L88) | `H02284` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03746](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L102) | `H02284` | `!list.length` | `ReturnStatement` | Không |
| [I03747](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L115) | `H02284` | `activePropertyId` | `BlockStatement` | Không |
| [I03748](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L122) | `H02284` | `!activePropertyId` | `ReturnStatement` | Không |
| [I03749](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L128) | `H02284` | `controller.signal.aborted` | `ReturnStatement` | Không |
| [I03750](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L148) | `H02284` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03751](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L166) | `H02286` | `!/^\d{1,9}$/.test(String(electricityPrice).trim())` | `BlockStatement` | Không |
| [I03752](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L169) | `H02286` | `!waterMethod` | `BlockStatement` | Không |
| [I03753](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L172) | `H02286` | `!/^\d{1,9}$/.test(String(waterPrice).trim())` | `BlockStatement` | Không |
| [I03754](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L175) | `H02286` | `!effectiveFromMonth` | `BlockStatement` | Có |
| [I03755](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L177) | `H02286` | `configData?.currentMonth && effectiveFromMonth < configData.currentMonth` | `BlockStatement` | Không |
| [I03756](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L194) | `H02287` | `saving &#124;&#124; !configData?.editable` | `ReturnStatement` | Không |
| [I03757](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L195) | `H02287` | `!validate()` | `ReturnStatement` | Không |
| [I03758](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L228) | `H02284` | `propsState.loading` | `BlockStatement` | Không |
| [I03759](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L237) | `H02284` | `propsState.error` | `BlockStatement` | Không |
| [I03760](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L247) | `H02284` | `!activeProperty` | `BlockStatement` | Không |
| [I03761](../../frontend/src/pages/host/WaterManagementPage.jsx#L52) | `H02289` | `!/^\d{4}-\d{2}$/.test(ym &#124;&#124; …)` | `ReturnStatement` | Không |
| [I03762](../../frontend/src/pages/host/WaterManagementPage.jsx#L118) | `H02290` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03763](../../frontend/src/pages/host/WaterManagementPage.jsx#L123) | `H02290` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03764](../../frontend/src/pages/host/WaterManagementPage.jsx#L137) | `H02290` | `!list.length` | `ReturnStatement` | Không |
| [I03765](../../frontend/src/pages/host/WaterManagementPage.jsx#L150) | `H02290` | `activePropertyId` | `BlockStatement` | Không |
| [I03766](../../frontend/src/pages/host/WaterManagementPage.jsx#L157) | `H02290` | `!activePropertyId` | `ReturnStatement` | Không |
| [I03767](../../frontend/src/pages/host/WaterManagementPage.jsx#L165) | `H02290` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03768](../../frontend/src/pages/host/WaterManagementPage.jsx#L171) | `H02290` | `initialRoomId` | `BlockStatement` | Không |
| [I03769](../../frontend/src/pages/host/WaterManagementPage.jsx#L173) | `H02290` | `match` | `ExpressionStatement` | Không |
| [I03770](../../frontend/src/pages/host/WaterManagementPage.jsx#L178) | `H02290` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03771](../../frontend/src/pages/host/WaterManagementPage.jsx#L194) | `H02290` | `stats.dirty === 0` | `ReturnStatement` | Không |
| [I03772](../../frontend/src/pages/host/WaterManagementPage.jsx#L227) | `H02290` | `floor && (row.floor &#124;&#124; …) !== floor` | `ReturnStatement` | Không |
| [I03773](../../frontend/src/pages/host/WaterManagementPage.jsx#L228) | `H02290` | `statusFilter !== …` | `BlockStatement` | Không |
| [I03774](../../frontend/src/pages/host/WaterManagementPage.jsx#L229) | `H02290` | `statusFilter === …` | `BlockStatement` | Có |
| [I03775](../../frontend/src/pages/host/WaterManagementPage.jsx#L230) | `H02290` | `![…, …, …].includes(effStatus)` | `ReturnStatement` | Không |
| [I03776](../../frontend/src/pages/host/WaterManagementPage.jsx#L231) | `H02290` | `statusFilter === …` | `BlockStatement` | Có |
| [I03777](../../frontend/src/pages/host/WaterManagementPage.jsx#L232) | `H02290` | `![…, …].includes(effStatus)` | `ReturnStatement` | Không |
| [I03778](../../frontend/src/pages/host/WaterManagementPage.jsx#L233) | `H02290` | `effStatus !== statusFilter` | `BlockStatement` | Không |
| [I03779](../../frontend/src/pages/host/WaterManagementPage.jsx#L237) | `H02290` | `q` | `BlockStatement` | Không |
| [I03780](../../frontend/src/pages/host/WaterManagementPage.jsx#L239) | `H02290` | `!hay.includes(q)` | `ReturnStatement` | Không |
| [I03781](../../frontend/src/pages/host/WaterManagementPage.jsx#L255) | `H02290` | `stats.dirty === 0` | `BlockStatement` | Không |
| [I03782](../../frontend/src/pages/host/WaterManagementPage.jsx#L286) | `H02298` | `String(nextId) === String(activePropertyId)` | `ReturnStatement` | Không |
| [I03783](../../frontend/src/pages/host/WaterManagementPage.jsx#L305) | `H02299` | `!nextMonth &#124;&#124; nextMonth === month` | `ReturnStatement` | Không |
| [I03784](../../frontend/src/pages/host/WaterManagementPage.jsx#L308) | `H02299` | `activePropertyId` | `ExpressionStatement` | Không |
| [I03785](../../frontend/src/pages/host/WaterManagementPage.jsx#L326) | `H02290` | `String(value).trim() !== …` | `ExpressionStatement` | Có |
| [I03786](../../frontend/src/pages/host/WaterManagementPage.jsx#L367) | `H02290` | `next.has(key)` | `ExpressionStatement` | Có |
| [I03787](../../frontend/src/pages/host/WaterManagementPage.jsx#L397) | `H02290` | `!selectedKeys.has(key)` | `ContinueStatement` | Không |
| [I03788](../../frontend/src/pages/host/WaterManagementPage.jsx#L398) | `H02290` | `row.calculationMethod === …` | `BlockStatement` | Có |
| [I03789](../../frontend/src/pages/host/WaterManagementPage.jsx#L400) | `H02290` | `ev.amount != null` | `ExpressionStatement` | Không |
| [I03790](../../frontend/src/pages/host/WaterManagementPage.jsx#L401) | `H02290` | `row.amount != null` | `BlockStatement` | Không |
| [I03791](../../frontend/src/pages/host/WaterManagementPage.jsx#L419) | `H02290` | `[…, …, …, …].includes(row.status)` | `ContinueStatement` | Không |
| [I03792](../../frontend/src/pages/host/WaterManagementPage.jsx#L421) | `H02290` | `row.calculationMethod === …` | `BlockStatement` | Có |
| [I03793](../../frontend/src/pages/host/WaterManagementPage.jsx#L423) | `H02290` | `!ev.valid &#124;&#124; ev.raw === …` | `ContinueStatement` | Không |
| [I03794](../../frontend/src/pages/host/WaterManagementPage.jsx#L424) | `H02290` | `!includeSavedUnchanged && !ev.dirty` | `ContinueStatement` | Không |
| [I03795](../../frontend/src/pages/host/WaterManagementPage.jsx#L426) | `H02290` | `includeSavedUnchanged && row.calculationMethod` | `BlockStatement` | Không |
| [I03796](../../frontend/src/pages/host/WaterManagementPage.jsx#L458) | `H02306` | `saving &#124;&#124; !ledger?.editable &#124;&#124; !ledger?.configured` | `ReturnStatement` | Không |
| [I03797](../../frontend/src/pages/host/WaterManagementPage.jsx#L460) | `H02306` | `entries.length === 0` | `BlockStatement` | Không |
| [I03798](../../frontend/src/pages/host/WaterManagementPage.jsx#L473) | `H02306` | `controller.signal.aborted` | `ReturnStatement` | Không |
| [I03799](../../frontend/src/pages/host/WaterManagementPage.jsx#L489) | `H02306` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03800](../../frontend/src/pages/host/WaterManagementPage.jsx#L493) | `H02306` | `saveAbortRef.current === controller` | `ExpressionStatement` | Không |
| [I03801](../../frontend/src/pages/host/WaterManagementPage.jsx#L494) | `H02306` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I03802](../../frontend/src/pages/host/WaterManagementPage.jsx#L506) | `H02307` | `entries.length === 0` | `ReturnStatement` | Không |
| [I03803](../../frontend/src/pages/host/WaterManagementPage.jsx#L546) | `H02290` | `propsState.loading` | `BlockStatement` | Không |
| [I03804](../../frontend/src/pages/host/WaterManagementPage.jsx#L556) | `H02290` | `propsState.error` | `BlockStatement` | Không |
| [I03805](../../frontend/src/pages/host/WaterManagementPage.jsx#L566) | `H02290` | `!activeProperty` | `BlockStatement` | Không |
| [I03806](../../frontend/src/pages/host/WaterManagementPage.jsx#L779) | `H02290` | `res.sentCount > 0` | `BlockStatement` | Không |
| [I03807](../../frontend/src/pages/host/WaterSettingsPage.jsx#L79) | `H02310` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03808](../../frontend/src/pages/host/WaterSettingsPage.jsx#L84) | `H02310` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03809](../../frontend/src/pages/host/WaterSettingsPage.jsx#L98) | `H02310` | `!list.length` | `ReturnStatement` | Không |
| [I03810](../../frontend/src/pages/host/WaterSettingsPage.jsx#L111) | `H02310` | `activePropertyId` | `BlockStatement` | Không |
| [I03811](../../frontend/src/pages/host/WaterSettingsPage.jsx#L118) | `H02310` | `!activePropertyId` | `ReturnStatement` | Không |
| [I03812](../../frontend/src/pages/host/WaterSettingsPage.jsx#L124) | `H02310` | `controller.signal.aborted` | `ReturnStatement` | Không |
| [I03813](../../frontend/src/pages/host/WaterSettingsPage.jsx#L136) | `H02310` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03814](../../frontend/src/pages/host/WaterSettingsPage.jsx#L154) | `H02312` | `!waterMethod` | `BlockStatement` | Không |
| [I03815](../../frontend/src/pages/host/WaterSettingsPage.jsx#L157) | `H02312` | `!/^\d{1,9}$/.test(String(waterPrice).trim())` | `BlockStatement` | Không |
| [I03816](../../frontend/src/pages/host/WaterSettingsPage.jsx#L160) | `H02312` | `waterMethod === …` | `BlockStatement` | Không |
| [I03817](../../frontend/src/pages/host/WaterSettingsPage.jsx#L162) | `H02312` | `cleaned !== … && !/^\d{1,5}(?:\.\d{1,3})?$/.test(cleaned)` | `BlockStatement` | Không |
| [I03818](../../frontend/src/pages/host/WaterSettingsPage.jsx#L166) | `H02312` | `!effectiveFromMonth` | `BlockStatement` | Có |
| [I03819](../../frontend/src/pages/host/WaterSettingsPage.jsx#L168) | `H02312` | `configData?.currentMonth && effectiveFromMonth < configData.currentMonth` | `BlockStatement` | Không |
| [I03820](../../frontend/src/pages/host/WaterSettingsPage.jsx#L185) | `H02313` | `saving &#124;&#124; !configData?.editable` | `ReturnStatement` | Không |
| [I03821](../../frontend/src/pages/host/WaterSettingsPage.jsx#L186) | `H02313` | `!validate()` | `ReturnStatement` | Không |
| [I03822](../../frontend/src/pages/host/WaterSettingsPage.jsx#L224) | `H02310` | `propsState.loading` | `BlockStatement` | Không |
| [I03823](../../frontend/src/pages/host/WaterSettingsPage.jsx#L233) | `H02310` | `propsState.error` | `BlockStatement` | Không |
| [I03824](../../frontend/src/pages/host/WaterSettingsPage.jsx#L243) | `H02310` | `!activeProperty` | `BlockStatement` | Không |
| [I05131](../../frontend/src/services/room-utilities.js#L27) | `H03338` | `!/^\d{4}-\d{2}$/.test(month &#124;&#124; …)` | `ReturnStatement` | Không |
| [I05132](../../frontend/src/services/room-utilities.js#L40) | `H03339` | `propertyId != null && propertyId !== …` | `ExpressionStatement` | Không |
| [I05133](../../frontend/src/services/room-utilities.js#L41) | `H03339` | `roomId != null && roomId !== …` | `ExpressionStatement` | Không |
| [I05134](../../frontend/src/services/room-utilities.js#L42) | `H03339` | `month` | `ExpressionStatement` | Không |
| [I05135](../../frontend/src/services/room-utilities.js#L110) | `H03346` | `!row.stays &#124;&#124; !readOn` | `ReturnStatement` | Không |
| [I05136](../../frontend/src/services/room-utilities.js#L141) | `H03349` | `milliUnits === null &#124;&#124; milliUnits === undefined` | `ReturnStatement` | Không |
| [I05137](../../frontend/src/services/room-utilities.js#L147) | `H03349` | `fracPart === 0` | `ReturnStatement` | Không |
| [I05138](../../frontend/src/services/room-utilities.js#L168) | `H03351` | `!meterSyntax.test(draft[startKey] ?? …) &#124;&#124; !meterSyntax.test(draft[endKey] ?? …)` | `ReturnStatement` | Không |
| [I05139](../../frontend/src/services/room-utilities.js#L195) | `H03353` | `!meterSyntax.test(draft[key])` | `ExpressionStatement` | Không |
| [I05140](../../frontend/src/services/room-utilities.js#L197) | `H03353` | `errors[start] &#124;&#124; errors[end]` | `ReturnStatement` | Không |
| [I05141](../../frontend/src/services/room-utilities.js#L199) | `H03353` | `delta < 0n` | `ExpressionStatement` | Không |
| [I05142](../../frontend/src/services/room-utilities.js#L202) | `H03352` | `!draft.readOn` | `ExpressionStatement` | Không |
| [I05143](../../frontend/src/services/room-utilities.js#L204) | `H03352` | `!rateSyntax.test(draft[key])` | `ExpressionStatement` | Không |
| [I05144](../../frontend/src/services/room-utilities.js#L208) | `H03352` | `draft.waterMode === …` | `ExpressionStatement` | Không |
| [I05145](../../frontend/src/services/room-utilities.js#L209) | `H03352` | `draft.waterMode === …` | `BlockStatement` | Không |
| [I05146](../../frontend/src/services/room-utilities.js#L211) | `H03352` | `!/^\d{1,3}$/.test(count) &#124;&#124; Number(count) > 200` | `ExpressionStatement` | Không |
| [I05147](../../frontend/src/services/room-utilities.js#L269) | `H03356` | `!changes &#124;&#124; Object.keys(changes).length === 0` | `ReturnStatement` | Không |
| [I05148](../../frontend/src/services/room-utilities.js#L285) | `H03357` | `!errors.readOn && row.periodStart && row.latestReadOn` | `BlockStatement` | Không |
| [I05149](../../frontend/src/services/room-utilities.js#L286) | `H03357` | `draft.readOn < row.periodStart &#124;&#124; draft.readOn > row.latestReadOn` | `BlockStatement` | Không |
| [I05150](../../frontend/src/services/room-utilities.js#L309) | `H03358` | `!row.periodStart &#124;&#124; !Array.isArray(allRows)` | `ReturnStatement` | Không |
| [I05151](../../frontend/src/services/room-utilities.js#L320) | `H03358` | `!prior` | `ReturnStatement` | Không |
| [I05152](../../frontend/src/services/room-utilities.js#L340) | `H03359` | `!row.handover` | `ContinueStatement` | Không |
| [I05153](../../frontend/src/services/room-utilities.js#L343) | `H03359` | `!edited` | `ContinueStatement` | Không |
| [I05154](../../frontend/src/services/room-utilities.js#L353) | `H03359` | `!edited` | `ContinueStatement` | Không |
| [I05155](../../frontend/src/services/room-utilities.js#L389) | `H03360` | `row.issue` | `ExpressionStatement` | Có |
| [I05156](../../frontend/src/services/room-utilities.js#L390) | `H03360` | `isUtilityRowFinal(row)` | `ExpressionStatement` | Có |
| [I05344](../../frontend/src/services/utilities-v2.js#L84) | `H03527` | `!/^\d{4}-\d{2}$/.test(month &#124;&#124; …)` | `ReturnStatement` | Không |
| [I05345](../../frontend/src/services/utilities-v2.js#L110) | `H03528` | `propertyId != null && propertyId !== …` | `ExpressionStatement` | Không |
| [I05346](../../frontend/src/services/utilities-v2.js#L111) | `H03528` | `month` | `ExpressionStatement` | Không |
| [I05347](../../frontend/src/services/utilities-v2.js#L112) | `H03528` | `roomId != null && roomId !== …` | `ExpressionStatement` | Không |
| [I05348](../../frontend/src/services/utilities-v2.js#L127) | `H03529` | `month` | `ExpressionStatement` | Không |
| [I05349](../../frontend/src/services/utilities-v2.js#L165) | `H03534` | `roomId != null && roomId !== …` | `ExpressionStatement` | Không |
| [I05350](../../frontend/src/services/utilities-v2.js#L197) | `H03538` | `roomId != null && roomId !== …` | `ExpressionStatement` | Không |
| [I05351](../../frontend/src/services/utilities-v2.js#L228) | `H03541` | `!METER_SYNTAX.test(str)` | `ReturnStatement` | Không |
| [I05352](../../frontend/src/services/utilities-v2.js#L240) | `H03542` | `value === null &#124;&#124; value === undefined &#124;&#124; value === …` | `ReturnStatement` | Không |
| [I05353](../../frontend/src/services/utilities-v2.js#L261) | `H03543` | `row.status === …` | `BlockStatement` | Không |
| [I05354](../../frontend/src/services/utilities-v2.js#L277) | `H03543` | `row.status === … &#124;&#124; row.status === … &#124;&#124; row.status === …` | `BlockStatement` | Không |
| [I05355](../../frontend/src/services/utilities-v2.js#L290) | `H03543` | `raw === …` | `BlockStatement` | Không |
| [I05356](../../frontend/src/services/utilities-v2.js#L305) | `H03543` | `currMilli === null` | `BlockStatement` | Không |
| [I05357](../../frontend/src/services/utilities-v2.js#L317) | `H03543` | `prevMilli === null` | `BlockStatement` | Không |
| [I05358](../../frontend/src/services/utilities-v2.js#L329) | `H03543` | `currMilli < prevMilli` | `BlockStatement` | Không |
| [I05359](../../frontend/src/services/utilities-v2.js#L369) | `H03544` | `typeof clipboardText !== …` | `ReturnStatement` | Không |
| [I05360](../../frontend/src/services/utilities-v2.js#L376) | `H03544` | `lines.length <= 1` | `ReturnStatement` | Không |
| [I05361](../../frontend/src/services/utilities-v2.js#L377) | `H03544` | `!lines.every(val => METER_SYNTAX.test(val))` | `ReturnStatement` | Không |
| [I05362](../../frontend/src/services/utilities-v2.js#L406) | `H03545` | `row.status === …` | `BlockStatement` | Không |
| [I05363](../../frontend/src/services/utilities-v2.js#L410) | `H03545` | `row.status === … &#124;&#124; row.status === …` | `BlockStatement` | Không |
| [I05364](../../frontend/src/services/utilities-v2.js#L415) | `H03545` | `isMeterBased ?? (row.calculationMethod == null &#124;&#124; row.calculationMethod === …)` | `BlockStatement` | Có |
| [I05365](../../frontend/src/services/utilities-v2.js#L418) | `H03545` | `ev.consumptionMilli != null` | `ExpressionStatement` | Không |
| [I05366](../../frontend/src/services/utilities-v2.js#L419) | `H03545` | `row.status === …` | `BlockStatement` | Có |
| [I05367](../../frontend/src/services/utilities-v2.js#L421) | `H03545` | `ev.amount != null` | `ExpressionStatement` | Không |
| [I05368](../../frontend/src/services/utilities-v2.js#L422) | `H03545` | `ev.dirty` | `BlockStatement` | Có |
| [I05369](../../frontend/src/services/utilities-v2.js#L424) | `H03545` | `ev.valid` | `BlockStatement` | Có |
| [I05370](../../frontend/src/services/utilities-v2.js#L427) | `H03545` | `ev.amount != null` | `ExpressionStatement` | Không |
| [I05371](../../frontend/src/services/utilities-v2.js#L430) | `H03545` | `ev.error` | `ExpressionStatement` | Không |
| [I05372](../../frontend/src/services/utilities-v2.js#L432) | `H03545` | `row.status === …` | `BlockStatement` | Có |
| [I05373](../../frontend/src/services/utilities-v2.js#L435) | `H03545` | `ev.amount != null` | `ExpressionStatement` | Không |
| [I05374](../../frontend/src/services/utilities-v2.js#L442) | `H03545` | `row.status === …` | `BlockStatement` | Có |
| [I05375](../../frontend/src/services/utilities-v2.js#L445) | `H03545` | `row.status === …` | `BlockStatement` | Có |
| [I06197](../../mobile/src/app/host/utilities.tsx#L155) | `H04193` | `Object.keys(edits).length` | `BlockStatement` | Không |
| [I06198](../../mobile/src/app/host/utilities.tsx#L169) | `H04193` | `!host.allowed &#124;&#124; !propertyId` | `BlockStatement` | Không |
| [I06199](../../mobile/src/app/host/utilities.tsx#L185) | `H04194` | `!refreshing` | `ExpressionStatement` | Không |
| [I06200](../../mobile/src/app/host/utilities.tsx#L191) | `H04194` | `!token` | `ThrowStatement` | Không |
| [I06201](../../mobile/src/app/host/utilities.tsx#L193) | `H04194` | `gen !== fetchGenRef.current &#124;&#124; controller.signal.aborted` | `ReturnStatement` | Không |
| [I06202](../../mobile/src/app/host/utilities.tsx#L201) | `H04194` | `userId` | `BlockStatement` | Không |
| [I06203](../../mobile/src/app/host/utilities.tsx#L203) | `H04194` | `gen !== fetchGenRef.current &#124;&#124; controller.signal.aborted` | `ReturnStatement` | Không |
| [I06204](../../mobile/src/app/host/utilities.tsx#L204) | `H04194` | `raw` | `BlockStatement` | Không |
| [I06205](../../mobile/src/app/host/utilities.tsx#L211) | `H04194` | `targetRow && !targetRow.saved && hasRealUtilityEdit(targetRow, patch)` | `BlockStatement` | Không |
| [I06206](../../mobile/src/app/host/utilities.tsx#L223) | `H04194` | `initialRoomId` | `BlockStatement` | Có |
| [I06207](../../mobile/src/app/host/utilities.tsx#L230) | `H04194` | `gen !== fetchGenRef.current &#124;&#124; controller.signal.aborted` | `ReturnStatement` | Không |
| [I06208](../../mobile/src/app/host/utilities.tsx#L237) | `H04194` | `gen === fetchGenRef.current && !controller.signal.aborted` | `BlockStatement` | Không |
| [I06209](../../mobile/src/app/host/utilities.tsx#L289) | `H04193` | `hasUnsavedChanges` | `BlockStatement` | Có |
| [I06210](../../mobile/src/app/host/utilities.tsx#L305) | `H04201` | `router.canGoBack()` | `ExpressionStatement` | Có |
| [I06211](../../mobile/src/app/host/utilities.tsx#L318) | `H04202` | `nextPropertyId === propertyId` | `ReturnStatement` | Không |
| [I06212](../../mobile/src/app/host/utilities.tsx#L335) | `H04203` | `nextMonth === month` | `ReturnStatement` | Không |
| [I06213](../../mobile/src/app/host/utilities.tsx#L366) | `H04205` | `!userId &#124;&#124; !propertyId` | `ReturnStatement` | Không |
| [I06214](../../mobile/src/app/host/utilities.tsx#L391) | `H04206` | `!validation.valid` | `ReturnStatement` | Không |
| [I06215](../../mobile/src/app/host/utilities.tsx#L405) | `H04206` | `priorRow && linkedDraft` | `BlockStatement` | Không |
| [I06216](../../mobile/src/app/host/utilities.tsx#L409) | `H04206` | `priorVal.valid` | `BlockStatement` | Không |
| [I06217](../../mobile/src/app/host/utilities.tsx#L436) | `H04207` | `saveLockRef.current &#124;&#124; !propertyId &#124;&#124; confirmItems.length === 0` | `ReturnStatement` | Không |
| [I06218](../../mobile/src/app/host/utilities.tsx#L446) | `H04207` | `!token` | `ThrowStatement` | Không |
| [I06219](../../mobile/src/app/host/utilities.tsx#L461) | `H04207` | `userId` | `BlockStatement` | Không |
| [I06220](../../mobile/src/app/host/utilities.tsx#L462) | `H04207` | `Object.keys(next).length > 0` | `BlockStatement` | Có |
| [I06221](../../mobile/src/app/host/utilities.tsx#L488) | `H04207` | `cause instanceof HostError && cause.status === 409` | `BlockStatement` | Không |
| [I06222](../../mobile/src/app/host/utilities.tsx#L508) | `H04208` | `!nextRow` | `BlockStatement` | Không |
| [I06223](../../mobile/src/app/host/utilities.tsx#L517) | `H04208` | `idx >= 0` | `BlockStatement` | Không |
| [I06224](../../mobile/src/app/host/utilities.tsx#L933) | `H04193` | `datePickerRowKey` | `ExpressionStatement` | Không |
| [I06225](../../mobile/src/app/host/utilities.tsx#L963) | `H04193` | `userId && propertyId` | `BlockStatement` | Không |
| [I06917](../../mobile/src/components/host/utilities-sheets.tsx#L62) | `H04810` | `!visible` | `ReturnStatement` | Không |
| [I06918](../../mobile/src/components/host/utilities-sheets.tsx#L230) | `H04812` | `!visible` | `ReturnStatement` | Không |
| [I06919](../../mobile/src/components/host/utilities-sheets.tsx#L316) | `H04813` | `!visible` | `ReturnStatement` | Không |
| [I06920](../../mobile/src/components/host/utilities-sheets.tsx#L512) | `H04815` | `!visible &#124;&#124; items.length === 0` | `ReturnStatement` | Không |
| [I06921](../../mobile/src/components/host/utilities-sheets.tsx#L526) | `H04815` | `!busy` | `ExpressionStatement` | Không |
| [I06922](../../mobile/src/components/host/utilities-sheets.tsx#L694) | `H04816` | `!visible` | `ReturnStatement` | Không |
| [I06923](../../mobile/src/components/host/utility-room-card.tsx#L98) | `H04817` | `row.issue` | `BlockStatement` | Có |
| [I06924](../../mobile/src/components/host/utility-room-card.tsx#L101) | `H04817` | `edited` | `BlockStatement` | Có |
| [I06925](../../mobile/src/components/host/utility-room-card.tsx#L104) | `H04817` | `isFinal` | `BlockStatement` | Không |
| [I08387](../../mobile/src/services/room-utilities-api.ts#L21) | `H05682` | `!candidate &#124;&#124; typeof candidate.month !== … &#124;&#124; typeof candidate.currentMonth !== … &#124;&#124; typeof candidate.editable !== … &#124;&#124; !Array.isArray(candidate.r` | `BlockStatement` | Không |
| [I08388](../../mobile/src/services/room-utilities-draft.ts#L71) | `H05688` | `file.exists` | `ExpressionStatement` | Không |
| [I08389](../../mobile/src/services/room-utilities.ts#L205) | `H05694` | `y && m` | `ReturnStatement` | Không |
| [I08390](../../mobile/src/services/room-utilities.ts#L223) | `H05695` | `!match` | `ReturnStatement` | Không |
| [I08391](../../mobile/src/services/room-utilities.ts#L239) | `H05696` | `!month &#124;&#124; !/^\d{4}-\d{2}$/.test(month)` | `ReturnStatement` | Không |
| [I08392](../../mobile/src/services/room-utilities.ts#L252) | `H05697` | `!iso &#124;&#124; !/^\d{4}-\d{2}-\d{2}$/.test(iso)` | `ReturnStatement` | Không |
| [I08393](../../mobile/src/services/room-utilities.ts#L317) | `H05703` | `!METER_SYNTAX.test(value)` | `ReturnStatement` | Không |
| [I08394](../../mobile/src/services/room-utilities.ts#L340) | `H05705` | `milliUnits == null` | `ReturnStatement` | Không |
| [I08395](../../mobile/src/services/room-utilities.ts#L356) | `H05706` | `amount == null &#124;&#124; amount === …` | `ReturnStatement` | Không |
| [I08396](../../mobile/src/services/room-utilities.ts#L374) | `H05707` | `firstDot === -1` | `ReturnStatement` | Không |
| [I08397](../../mobile/src/services/room-utilities.ts#L400) | `H05709` | `!row.stays?.length &#124;&#124; !readOn &#124;&#124; !row.periodStart` | `ReturnStatement` | Không |
| [I08398](../../mobile/src/services/room-utilities.ts#L450) | `H05711` | `!changes &#124;&#124; Object.keys(changes).length === 0` | `ReturnStatement` | Không |
| [I08399](../../mobile/src/services/room-utilities.ts#L479) | `H05713` | `!METER_SYNTAX.test(startVal)` | `BlockStatement` | Không |
| [I08400](../../mobile/src/services/room-utilities.ts#L482) | `H05713` | `!METER_SYNTAX.test(endVal)` | `BlockStatement` | Không |
| [I08401](../../mobile/src/services/room-utilities.ts#L485) | `H05713` | `errors[startKey] &#124;&#124; errors[endKey]` | `ReturnStatement` | Không |
| [I08402](../../mobile/src/services/room-utilities.ts#L489) | `H05713` | `diff < 0n` | `BlockStatement` | Không |
| [I08403](../../mobile/src/services/room-utilities.ts#L496) | `H05712` | `!draft.readOn &#124;&#124; !/^\d{4}-\d{2}-\d{2}$/.test(draft.readOn)` | `BlockStatement` | Không |
| [I08404](../../mobile/src/services/room-utilities.ts#L501) | `H05712` | `!RATE_SYNTAX.test(draft[key].trim())` | `BlockStatement` | Không |
| [I08405](../../mobile/src/services/room-utilities.ts#L510) | `H05712` | `draft.waterMode === …` | `BlockStatement` | Có |
| [I08406](../../mobile/src/services/room-utilities.ts#L513) | `H05712` | `draft.waterMode === …` | `BlockStatement` | Không |
| [I08407](../../mobile/src/services/room-utilities.ts#L518) | `H05712` | `!/^\d{1,3}$/.test(countText) &#124;&#124; Number(countText) > 200` | `BlockStatement` | Có |
| [I08408](../../mobile/src/services/room-utilities.ts#L535) | `H05714` | `unitsMilli === null &#124;&#124; errors[rateKey]` | `ReturnStatement` | Không |
| [I08409](../../mobile/src/services/room-utilities.ts#L565) | `H05715` | `!errors.readOn && row.periodStart && row.latestReadOn` | `BlockStatement` | Không |
| [I08410](../../mobile/src/services/room-utilities.ts#L566) | `H05715` | `draft.readOn < row.periodStart &#124;&#124; draft.readOn > row.latestReadOn` | `BlockStatement` | Không |
| [I08411](../../mobile/src/services/room-utilities.ts#L590) | `H05716` | `!row.periodStart` | `BlockStatement` | Không |
| [I08412](../../mobile/src/services/room-utilities.ts#L604) | `H05716` | `!prior` | `ReturnStatement` | Không |
| [I08413](../../mobile/src/services/room-utilities.ts#L629) | `H05717` | `!row.handover` | `ContinueStatement` | Không |
| [I08414](../../mobile/src/services/room-utilities.ts#L631) | `H05717` | `!hasRealUtilityEdit(row, edits[key])` | `ContinueStatement` | Không |
| [I08415](../../mobile/src/services/room-utilities.ts#L639) | `H05717` | `!hasRealUtilityEdit(row, edits[key], linkedDraft)` | `ContinueStatement` | Không |
| [I08416](../../mobile/src/services/room-utilities.ts#L679) | `H05718` | `row.issue` | `ExpressionStatement` | Có |
| [I08417](../../mobile/src/services/room-utilities.ts#L680) | `H05718` | `isUtilityRowFinal(row)` | `ExpressionStatement` | Có |
| [I08418](../../mobile/src/services/room-utilities.ts#L721) | `H05720` | `label` | `ExpressionStatement` | Không |
| [I08419](../../mobile/src/services/room-utilities.ts#L745) | `H05721` | `filter.roomId != null && row.roomId !== filter.roomId` | `ReturnStatement` | Không |
| [I08420](../../mobile/src/services/room-utilities.ts#L746) | `H05721` | `filter.floor !== … && (row.floor &#124;&#124; …).trim() !== filter.floor` | `ReturnStatement` | Không |
| [I08421](../../mobile/src/services/room-utilities.ts#L752) | `H05721` | `filter.status === … && (!isUtilityRowFinal(row) &#124;&#124; edited)` | `ReturnStatement` | Không |
| [I08422](../../mobile/src/services/room-utilities.ts#L753) | `H05721` | `filter.status === … && (isUtilityRowFinal(row) &#124;&#124; Boolean(row.issue) &#124;&#124; edited)` | `BlockStatement` | Không |
| [I08423](../../mobile/src/services/room-utilities.ts#L756) | `H05721` | `filter.status === … && !edited` | `ReturnStatement` | Không |
| [I08424](../../mobile/src/services/room-utilities.ts#L757) | `H05721` | `filter.status === … && !row.issue` | `ReturnStatement` | Không |
| [I08425](../../mobile/src/services/room-utilities.ts#L759) | `H05721` | `query` | `BlockStatement` | Không |
| [I08426](../../mobile/src/services/room-utilities.ts#L761) | `H05721` | `!hay.includes(query)` | `ReturnStatement` | Không |
| [I08427](../../mobile/src/services/room-utilities.ts#L779) | `H05722` | `!rows.length` | `ReturnStatement` | Không |
| [I08428](../../mobile/src/services/room-utilities.ts#L790) | `H05723` | `row.issue` | `ReturnStatement` | Không |
| [I08429](../../mobile/src/services/room-utilities.ts#L845) | `H05726` | `data?.version !== 1 &#124;&#124; typeof data.edits !== … &#124;&#124; !data.edits` | `BlockStatement` | Không |
| [I08430](../../mobile/src/services/room-utilities.ts#L850) | `H05726` | `typeof rawPatch !== … &#124;&#124; !rawPatch` | `ContinueStatement` | Không |
| [I08431](../../mobile/src/services/room-utilities.ts#L854) | `H05726` | `typeof p[field] === …` | `BlockStatement` | Không |
| [I08432](../../mobile/src/services/room-utilities.ts#L855) | `H05726` | `field === …` | `BlockStatement` | Có |
| [I08433](../../mobile/src/services/room-utilities.ts#L856) | `H05726` | `p[field] === … &#124;&#124; p[field] === … &#124;&#124; p[field] === …` | `BlockStatement` | Không |
| [I08434](../../mobile/src/services/room-utilities.ts#L864) | `H05726` | `Object.keys(patch).length > 0` | `ExpressionStatement` | Không |
| [I08435](../../mobile/src/services/room-utilities.ts#L876) | `H05727` | `!startIso &#124;&#124; !endIso &#124;&#124; !/^\d{4}-\d{2}-\d{2}$/.test(startIso) &#124;&#124; !/^\d{4}-\d{2}-\d{2}$/.test(endIso) &#124;&#124; startIso > endIso` | `BlockStatement` | Không |
| [I08638](../../mobile/tests/room-utilities.test.ts#L35) | `H05947` | `typeof value === …` | `ThrowStatement` | Không |
| [I08958](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L54) | `H06719` | `(unit == null)` | `RETURN` | Không |
| [I08959](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L83) | `H06721` | `(mode == null)` | `RETURN` | Không |
| [I08965](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L127) | `H06738` | `(electricityStatus != null)` | `RETURN` | Không |
| [I08966](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L136) | `H06739` | `(waterStatus != null)` | `RETURN` | Không |
| [I08967](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L162) | `H06742` | `(electricityConsumption != null)` | `RETURN` | Không |
| [I08968](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L163) | `H06742` | `(electricityStart != null && electricityEnd != null)` | `RETURN` | Không |
| [I08969](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L173) | `H06743` | `(waterConsumption != null)` | `RETURN` | Không |
| [I08970](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L174) | `H06743` | `(waterMode == WaterMode.METER && waterStart != null && waterEnd != null)` | `RETURN` | Không |
| [I10777](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L133) | `H08452` | `(!editable(property))` | `THROW` | Không |
| [I10778](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L142) | `H08452` | `(effectiveMonth.isBefore(currentMonth))` | `THROW` | Không |
| [I10779](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L150) | `H08452` | `(!updatingElectricity && !updatingWater)` | `THROW` | Không |
| [I10780](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L153) | `H08452` | `(updatingWater && (request.waterCalculationMethod() == null &#124;&#124; request.waterUnitPrice() == null))` | `THROW` | Không |
| [I10781](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L166) | `H08452` | `(priorActive != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10782](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L175) | `H08452` | `(updatingElectricity)` | `EXPRESSION_STATEMENT` | Không |
| [I10783](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L178) | `H08452` | `(updatingWater)` | `EXPRESSION_STATEMENT` | Không |
| [I10784](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L220) | `H08453` | `(!roomIds.isEmpty())` | `VARIABLE` | Không |
| [I10785](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L224) | `H08453` | `(r.effectiveElectricityStatus() == RoomUtilityReading.ReadingStatus.SAVED)` | `EXPRESSION_STATEMENT` | Không |
| [I10786](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L225) | `H08453` | `(r.effectiveWaterStatus() == RoomUtilityReading.ReadingStatus.SAVED)` | `EXPRESSION_STATEMENT` | Không |
| [I10787](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L262) | `H08454` | `(rt.getElectricityPrice() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10788](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L263) | `H08454` | `(rt.getWaterPrice() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10789](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L326) | `H08458` | `(ym.getYear() >= 1900 && ym.getYear() <= 9998)` | `RETURN` | Không |
| [I11562](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L125) | `H08911` | `(month.isAfter(YearMonth.from(RoomTenancyService.today())))` | `THROW` | Không |
| [I11563](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L130) | `H08911` | `(!editable(scope.property()))` | `THROW` | Không |
| [I11564](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L141) | `H08911` | `(!requestedRooms.contains(existing.getRoomId()))` | `CONTINUE` | Không |
| [I11565](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L143) | `H08911` | `(prior != null)` | `EXPRESSION_STATEMENT` | Không |
| [I11566](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L147) | `H08911` | `(!touched.add(entry.tenancyKey()))` | `THROW` | Không |
| [I11567](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L149) | `H08911` | `(target == null &#124;&#124; !target.room().getRoomId().equals(entry.roomId()))` | `THROW` | Không |
| [I11568](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L154) | `H08911` | `(target.issue() != null)` | `THROW` | Không |
| [I11569](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L157) | `H08911` | `(!Objects.equals(row == null ? null : row.getRevision(), entry.revision()))` | `THROW` | Không |
| [I11570](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L160) | `H08911` | `(row == null)` | `VARIABLE` | Không |
| [I11571](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L162) | `H08911` | `(tenancyId == null)` | `VARIABLE` | Không |
| [I11572](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L165) | `H08911` | `(target.lease().closedDate() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I11573](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L183) | `H08911` | `(used && changes.contains(prior) && previous(scope, row.getRoomId(), row.getTenancyId(), row.getPeriodStart(), row) != prior)` | `THROW` | Không |
| [I11574](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L206) | `H08912` | `(inventory.isEmpty())` | `RETURN` | Không |
| [I11575](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L231) | `H08912` | `(!tenancyIds.isEmpty())` | `EXPRESSION_STATEMENT` | Không |
| [I11576](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L259) | `H08913` | `(….equals(room.getStatus()) && leases.stream().noneMatch((lease)->lease.closedDate() == null) && (room.getLeaseStartDate() == null ? YearMonth.from(today).equals(month) : !room.getLeaseStartDate().isAfter(last)))` | `EXPRESSION_STATEMENT` | Không |
| [I11577](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L276) | `H08914` | `(!start.equals(end))` | `RETURN` | Không |
| [I11578](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L303) | `H08916` | `(lease == null)` | `RETURN` | Không |
| [I11579](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L310) | `H08916` | `(sheet != null && (sheet.meterReadOn() == null &#124;&#124; sheet.meterReadOn().isAfter(target.limit()) &#124;&#124; target.handover() && sheet.meterReadOn().isAfter(target.until())))` | `EXPRESSION_STATEMENT` | Không |
| [I11580](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L371) | `H08919` | `(label == null)` | `CONTINUE` | Không |
| [I11581](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L373) | `H08919` | `(prior == null &#124;&#124; !changes.contains(row) && !changes.contains(prior))` | `CONTINUE` | Không |
| [I11582](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L382) | `H08919` | `(!electricityMatches &#124;&#124; !waterMatches)` | `THROW` | Không |
| [I11583](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L406) | `H08921` | `(entry.readOn().isBefore(target.from()) &#124;&#124; entry.readOn().isAfter(target.limit()))` | `THROW` | Không |
| [I11584](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L461) | `H08923` | `(start == null &#124;&#124; end == null)` | `THROW` | Không |
| [I11585](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L463) | `H08923` | `(end.compareTo(start) < 0)` | `THROW` | Không |
| [I11586](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L486) | `H08925` | `(contract == null &#124;&#124; contract.waterUnit() == null &#124;&#124; contract.waterUnit().isBlank())` | `VARIABLE` | Không |
| [I11587](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L519) | `H08927` | `(month.getYear() >= 1900 && month.getYear() <= 9998)` | `RETURN` | Không |
| [I11928](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L50) | `H09118` | `(realtime != null)` | `EXPRESSION_STATEMENT` | Không |
| [I11929](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L295) | `H09120` | `(month.isAfter(YearMonth.from(RoomTenancyService.today())))` | `THROW` | Không |
| [I11930](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L300) | `H09120` | `(!editable(scope.property()))` | `THROW` | Không |
| [I11931](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L312) | `H09120` | `(!seen.add(entry.tenancyKey()))` | `THROW` | Không |
| [I11932](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L316) | `H09120` | `(target == null &#124;&#124; !target.room().getRoomId().equals(entry.roomId()))` | `THROW` | Không |
| [I11933](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L320) | `H09120` | `(!….equals(target.roomState()))` | `THROW` | Không |
| [I11934](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L325) | `H09120` | `(row != null && row.effectiveElectricityStatus() == ReadingStatus.FINALIZED)` | `THROW` | Không |
| [I11935](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L329) | `H09120` | `(!Objects.equals(row == null ? null : row.getRevision(), entry.revision()))` | `THROW` | Không |
| [I11936](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L334) | `H09120` | `(readOn.isBefore(target.from()) &#124;&#124; readOn.isAfter(target.limit()))` | `THROW` | Không |
| [I11937](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L339) | `H09120` | `(terms == null)` | `THROW` | Không |
| [I11938](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L342) | `H09120` | `(prev.reading() == null)` | `THROW` | Không |
| [I11939](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L345) | `H09120` | `(entry.currentReading().compareTo(prev.reading()) < 0)` | `THROW` | Không |
| [I11940](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L350) | `H09120` | `(row == null)` | `EXPRESSION_STATEMENT` | Không |
| [I11941](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L365) | `H09120` | `(request.finalizePeriod())` | `EXPRESSION_STATEMENT` | Không |
| [I11942](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L406) | `H09122` | `(month.isAfter(YearMonth.from(RoomTenancyService.today())))` | `THROW` | Không |
| [I11943](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L411) | `H09122` | `(!editable(scope.property()))` | `THROW` | Không |
| [I11944](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L424) | `H09122` | `(!seen.add(entry.tenancyKey()))` | `THROW` | Không |
| [I11945](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L428) | `H09122` | `(target == null &#124;&#124; !target.room().getRoomId().equals(entry.roomId()))` | `THROW` | Không |
| [I11946](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L432) | `H09122` | `(!….equals(target.roomState()))` | `THROW` | Không |
| [I11947](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L437) | `H09122` | `(row != null && row.effectiveWaterStatus() == ReadingStatus.FINALIZED)` | `THROW` | Không |
| [I11948](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L441) | `H09122` | `(!Objects.equals(row == null ? null : row.getRevision(), entry.revision()))` | `THROW` | Không |
| [I11949](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L446) | `H09122` | `(readOn.isBefore(target.from()) &#124;&#124; readOn.isAfter(target.limit()))` | `THROW` | Không |
| [I11950](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L451) | `H09122` | `(terms == null)` | `THROW` | Không |
| [I11951](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L461) | `H09122` | `(method == WaterCalculationMethod.METER_BASED)` | `IF` | Có |
| [I11952](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L462) | `H09122` | `(entry.currentReading() == null)` | `THROW` | Không |
| [I11953](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L466) | `H09122` | `(prev.reading() == null)` | `THROW` | Không |
| [I11954](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L469) | `H09122` | `(entry.currentReading().compareTo(prev.reading()) < 0)` | `THROW` | Không |
| [I11955](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L477) | `H09122` | `(method == WaterCalculationMethod.PER_PERSON)` | `EXPRESSION_STATEMENT` | Có |
| [I11956](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L484) | `H09122` | `(row == null)` | `EXPRESSION_STATEMENT` | Không |
| [I11957](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L488) | `H09122` | `(row.effectiveElectricityStatus() == ReadingStatus.UNRECORDED)` | `EXPRESSION_STATEMENT` | Không |
| [I11958](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L500) | `H09122` | `(request.finalizePeriod())` | `EXPRESSION_STATEMENT` | Không |
| [I11959](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L529) | `H09123` | `(!editable(property))` | `THROW` | Không |
| [I11960](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L536) | `H09123` | `(request.kind() != RoomUtilityMeterBaseline.Kind.INITIAL && (request.reason() == null &#124;&#124; request.reason().isBlank()))` | `THROW` | Không |
| [I11961](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L554) | `H09123` | `(request.tenancyKey() != null && !request.tenancyKey().isBlank())` | `VARIABLE` | Không |
| [I11962](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L556) | `H09123` | `(request.tenancyKey().startsWith(…))` | `VARIABLE` | Có |
| [I11963](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L561) | `H09123` | `(request.tenancyKey().startsWith(…))` | `VARIABLE` | Không |
| [I11964](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L568) | `H09123` | `(matchedTenancy != null)` | `EXPRESSION_STATEMENT` | Không |
| [I11965](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L571) | `H09123` | `(request.kind() == RoomUtilityMeterBaseline.Kind.INITIAL)` | `VARIABLE` | Không |
| [I11966](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L573) | `H09123` | `(utilityType == UtilityType.ELECTRICITY)` | `VARIABLE` | Có |
| [I11967](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L576) | `H09123` | `(hasFinalized)` | `THROW` | Không |
| [I11968](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L583) | `H09123` | `(utilityType == UtilityType.WATER)` | `VARIABLE` | Không |
| [I11969](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L586) | `H09123` | `(hasFinalized)` | `THROW` | Không |
| [I11970](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L626) | `H09124` | `(closedLease == null &#124;&#124; finalReading == null &#124;&#124; checkoutDate == null)` | `RETURN` | Không |
| [I11971](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L634) | `H09124` | `(target == null)` | `RETURN` | Không |
| [I11972](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L637) | `H09124` | `(row != null && row.effectiveElectricityStatus() == ReadingStatus.FINALIZED)` | `RETURN` | Không |
| [I11973](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L641) | `H09124` | `(prev.reading() == null)` | `RETURN` | Không |
| [I11974](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L644) | `H09124` | `(finalReading.compareTo(prev.reading()) < 0)` | `THROW` | Không |
| [I11975](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L649) | `H09124` | `(terms == null)` | `RETURN` | Không |
| [I11976](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L651) | `H09124` | `(row == null)` | `EXPRESSION_STATEMENT` | Không |
| [I11977](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L680) | `H09125` | `(closedLease == null &#124;&#124; finalReading == null &#124;&#124; checkoutDate == null)` | `RETURN` | Không |
| [I11978](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L688) | `H09125` | `(target == null)` | `RETURN` | Không |
| [I11979](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L690) | `H09125` | `(terms == null &#124;&#124; terms.method() != WaterCalculationMethod.METER_BASED)` | `RETURN` | Không |
| [I11980](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L693) | `H09125` | `(row != null && row.effectiveWaterStatus() == ReadingStatus.FINALIZED)` | `RETURN` | Không |
| [I11981](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L697) | `H09125` | `(prev.reading() == null)` | `RETURN` | Không |
| [I11982](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L700) | `H09125` | `(finalReading.compareTo(prev.reading()) < 0)` | `THROW` | Không |
| [I11983](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L705) | `H09125` | `(row == null)` | `EXPRESSION_STATEMENT` | Không |
| [I11984](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L712) | `H09125` | `(row.effectiveElectricityStatus() == ReadingStatus.UNRECORDED)` | `EXPRESSION_STATEMENT` | Không |
| [I11985](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L748) | `H09126` | `(roomId != null && !roomNames.containsKey(roomId))` | `THROW` | Không |
| [I11986](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L758) | `H09126` | `(utilityType == UtilityType.ELECTRICITY)` | `VARIABLE` | Có |
| [I11987](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L760) | `H09126` | `(st == ReadingStatus.UNRECORDED)` | `CONTINUE` | Không |
| [I11988](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L769) | `H09126` | `(st == ReadingStatus.UNRECORDED)` | `CONTINUE` | Không |
| [I11989](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L811) | `H09127` | `(inventory.isEmpty())` | `RETURN` | Không |
| [I11990](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L849) | `H09127` | `(!tenancyIds.isEmpty())` | `VARIABLE` | Không |
| [I11991](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L853) | `H09127` | `(existingIds.add(r.getId()))` | `EXPRESSION_STATEMENT` | Không |
| [I11992](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L867) | `H09127` | `(usesThisUtility && b.getIssuedAt() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I11993](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L900) | `H09128` | `(overlapping)` | `EXPRESSION_STATEMENT` | Có |
| [I11994](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L903) | `H09128` | `(limit.isBefore(from))` | `EXPRESSION_STATEMENT` | Có |
| [I11995](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L914) | `H09128` | `(….equals(room.getStatus()) && leases.stream().noneMatch((lease)->lease.closedDate() == null) && (room.getLeaseStartDate() == null ? YearMonth.from(today).equals(month) : !room.getLeaseStartDate().isAfter(last)))` | `EXPRESSION_STATEMENT` | Không |
| [I11996](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L941) | `H09129` | `(target.lease() == null)` | `EXPRESSION_STATEMENT` | Không |
| [I11997](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L951) | `H09129` | `(….equals(target.roomState()))` | `EXPRESSION_STATEMENT` | Không |
| [I11998](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L965) | `H09129` | `(terms == null)` | `EXPRESSION_STATEMENT` | Không |
| [I11999](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L979) | `H09129` | `(isFinalized &#124;&#124; (storedStatus == ReadingStatus.SAVED && prev.reading() != null))` | `VARIABLE` | Có |
| [I12000](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L988) | `H09129` | `(cons != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12001](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L989) | `H09129` | `(isFinalized)` | `EXPRESSION_STATEMENT` | Có |
| [I12002](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L991) | `H09129` | `(amt != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12003](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L994) | `H09129` | `(amt != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12004](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1006) | `H09129` | `(prev.reading() == null)` | `EXPRESSION_STATEMENT` | Có |
| [I12005](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1064) | `H09131` | `(details != null && details.electricityPrice() != null)` | `VARIABLE` | Không |
| [I12006](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1090) | `H09133` | `(target.lease() == null)` | `RETURN` | Không |
| [I12007](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1113) | `H09135` | `(details != null && (details.waterPrice() != null &#124;&#124; (details.waterUnit() != null && !details.waterUnit().isBlank())))` | `VARIABLE` | Không |
| [I12008](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1115) | `H09135` | `(method == null &#124;&#124; details.waterPrice() == null &#124;&#124; details.waterPrice().signum() < 0)` | `RETURN` | Không |
| [I12009](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1119) | `H09135` | `(cfg == null &#124;&#124; cfg.getWaterCalculationMethod() == null &#124;&#124; cfg.getWaterUnitPrice() == null)` | `RETURN` | Không |
| [I12010](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1146) | `H09136` | `(row.consumption() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12011](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1147) | `H09136` | `(row.amount() != null)` | `VARIABLE` | Không |
| [I12012](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1149) | `H09136` | `(….equals(row.status()))` | `EXPRESSION_STATEMENT` | Có |
| [I12013](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1180) | `H09137` | `(lease == null)` | `RETURN` | Không |
| [I12014](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1209) | `H09137` | `(finalized)` | `EXPRESSION_STATEMENT` | Có |
| [I12015](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1211) | `H09137` | `(active && terms != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12016](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1217) | `H09137` | `(amount != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12017](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1222) | `H09137` | `(finalized)` | `EXPRESSION_STATEMENT` | Có |
| [I12018](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1223) | `H09137` | `(….equals(target.roomState()))` | `EXPRESSION_STATEMENT` | Có |
| [I12019](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1224) | `H09137` | `(!active)` | `EXPRESSION_STATEMENT` | Có |
| [I12020](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1225) | `H09137` | `(terms == null)` | `EXPRESSION_STATEMENT` | Có |
| [I12021](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1228) | `H09137` | `(saved)` | `EXPRESSION_STATEMENT` | Có |
| [I12022](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1229) | `H09137` | `(metered && start == null)` | `EXPRESSION_STATEMENT` | Có |
| [I12023](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1251) | `H09138` | `(utilityType == UtilityType.ELECTRICITY)` | `RETURN` | Không |
| [I12024](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1295) | `H09139` | `(latestReplacement != null && (priorDate == null &#124;&#124; !latestReplacement.getEffectiveDate().isBefore(priorDate)))` | `RETURN` | Không |
| [I12025](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1309) | `H09139` | `(priorSameTenancy != null)` | `VARIABLE` | Không |
| [I12026](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1312) | `H09139` | `(priorMonth.plusMonths(1).isBefore(scope.month()))` | `VARIABLE` | Không |
| [I12027](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1336) | `H09139` | `(contract != null && !….equalsIgnoreCase(contract.getStatus()))` | `EXPRESSION_STATEMENT` | Không |
| [I12028](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1338) | `H09139` | `(contractReading == null)` | `VARIABLE` | Không |
| [I12029](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1340) | `H09139` | `(details != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12030](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1343) | `H09139` | `(contractReading != null)` | `EXPRESSION_STATEMENT` | Có |
| [I12031](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1347) | `H09139` | `(savedTenancy != null && savedTenancy.getInitialElectricityReading() != null)` | `EXPRESSION_STATEMENT` | Có |
| [I12032](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1353) | `H09139` | `(target.lease().initialElectricityReading() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12033](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1361) | `H09139` | `(handoverReading != null)` | `VARIABLE` | Không |
| [I12034](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1383) | `H09139` | `(b.getTenancyId() != null)` | `RETURN` | Không |
| [I12035](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1392) | `H09139` | `(initialBaseline != null)` | `VARIABLE` | Không |
| [I12036](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1426) | `H09140` | `(prevClosed == null)` | `RETURN` | Không |
| [I12037](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1427) | `H09140` | `(prevClosed.getFinalElectricityReading() != null)` | `RETURN` | Không |
| [I12038](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1435) | `H09140` | `(fromScope != null)` | `RETURN` | Không |
| [I12039](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1452) | `H09141` | `(contract == null)` | `RETURN` | Không |
| [I12040](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1453) | `H09141` | `(contract.getContractNumber() != null && !contract.getContractNumber().isBlank())` | `RETURN` | Không |
| [I12041](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1497) | `H09142` | `(latestReplacement != null && (priorDate == null &#124;&#124; !latestReplacement.getEffectiveDate().isBefore(priorDate)))` | `RETURN` | Không |
| [I12042](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1511) | `H09142` | `(priorSameTenancy != null)` | `VARIABLE` | Không |
| [I12043](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1514) | `H09142` | `(priorMonth.plusMonths(1).isBefore(scope.month()))` | `VARIABLE` | Không |
| [I12044](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1537) | `H09142` | `(contract != null && !….equalsIgnoreCase(contract.getStatus()) && contract.getInitialWaterReading() != null)` | `EXPRESSION_STATEMENT` | Có |
| [I12045](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1541) | `H09142` | `(savedTenancy != null && savedTenancy.getInitialWaterReading() != null)` | `EXPRESSION_STATEMENT` | Có |
| [I12046](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1547) | `H09142` | `(target.lease().initialWaterReading() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12047](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1555) | `H09142` | `(handoverReading != null)` | `VARIABLE` | Không |
| [I12048](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1576) | `H09142` | `(b.getTenancyId() != null)` | `RETURN` | Không |
| [I12049](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1584) | `H09142` | `(initialBaseline != null)` | `VARIABLE` | Không |
| [I12050](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1617) | `H09143` | `(prevClosed == null)` | `RETURN` | Không |
| [I12051](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1618) | `H09143` | `(prevClosed.getFinalWaterReading() != null)` | `RETURN` | Không |
| [I12052](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1629) | `H09143` | `(fromScope != null)` | `RETURN` | Không |
| [I12053](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1649) | `H09144` | `(tenancyId == null)` | `VARIABLE` | Không |
| [I12054](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1652) | `H09144` | `(target.lease().closedDate() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12055](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1750) | `H09150` | `(!start.equals(end))` | `RETURN` | Không |
| [I12056](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1776) | `H09152` | `(ym.getYear() >= 1900 && ym.getYear() <= 9998)` | `RETURN` | Không |
| [I12433](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L79) | `H10118` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12434](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L80) | `H10118` | `(body != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12435](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L104) | `H10119` | `(i < 2)` | `EXPRESSION_STATEMENT` | Không |
| [I12436](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L114) | `H10119` | `(i != 1)` | `EXPRESSION_STATEMENT` | Không |
| [I12437](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L199) | `H10120` | `(i == 0)` | `EXPRESSION_STATEMENT` | Không |
| [I12438](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L201) | `H10120` | `(i == 0)` | `EXPRESSION_STATEMENT` | Không |
| [I12439](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L215) | `H10120` | `(i == 0)` | `EXPRESSION_STATEMENT` | Không |

## Callback và lambda

| Mã | Hàm chứa | Tham số | Điểm nhận | Dòng kết thúc |
| --- | --- | --- | --- | --- |
| [L01177 check-room-utilities.cjs](../../frontend/scripts/check-room-utilities.cjs#L15) | — | — | `async () => { const browser = await chromium.launch({ channel: …, headless: true }); try { const page = await browser.newPage({ reducedMotion: … }` | 276 |
| [L01178 check-room-utilities.cjs](../../frontend/scripts/check-room-utilities.cjs#L21) | — | `e` | `page.on` | 21 |
| [L01179 check-room-utilities.cjs](../../frontend/scripts/check-room-utilities.cjs#L22) | — | `msg` | `page.on` | 24 |
| [L01180 check-room-utilities.cjs](../../frontend/scripts/check-room-utilities.cjs#L25) | — | — | `page.addInitScript` | 25 |
| [L01181 check-room-utilities.cjs](../../frontend/scripts/check-room-utilities.cjs#L26) | — | `r` | `page.route` | 26 |
| [L01182 check-room-utilities.cjs](../../frontend/scripts/check-room-utilities.cjs#L96) | — | `route` | `page.route` | 155 |
| [L01183 check-room-utilities.cjs](../../frontend/scripts/check-room-utilities.cjs#L123) | — | `row` | `ledgerRows.map` | 151 |
| [L01184 check-room-utilities.cjs](../../frontend/scripts/check-room-utilities.cjs#L124) | — | `e` | `body.entries.find` | 124 |
| [L01185 check-room-utilities.cjs](../../frontend/scripts/check-room-utilities.cjs#L194) | — | — | `page.evaluate` | 194 |
| [L01186 check-room-utilities.cjs](../../frontend/scripts/check-room-utilities.cjs#L224) | — | — | `page.evaluate` | 224 |
| [L01187 check-room-utilities.cjs](../../frontend/scripts/check-room-utilities.cjs#L237) | — | `e` | `saves.at(-1).entries.map` | 237 |
| [L01188 check-room-utilities.cjs](../../frontend/scripts/check-room-utilities.cjs#L276) | — | `e` | `(async () => { const browser = await chromium.launch({ channel: …, headless: true }); try { const page = await browser.newPage({ reducedMotion: …` | 279 |
| [L03316 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L111) | `H00960` | `event` | — | 112 |
| [L03317 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L114) | `H00960` | — | — | 114 |
| [L03318 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L148) | `H00961` | — | `useEffect` | 150 |
| [L03319 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L158) | `H00961` | `fieldName` | `useCallback` | 160 |
| [L03320 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L159) | `H00961` | `prev` | `setTouchedFields` | 159 |
| [L03321 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L167) | `H00961` | — | `useMemo` | 175 |
| [L03322 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L170) | `H00961` | `[key, message]` | `Object.entries(validation.errors).filter` | 173 |
| [L03323 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L215) | `H00961` | `name, value` | `useCallback` | 215 |
| [L03324 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L321) | `H00961` | — | — | 321 |
| [L03325 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L373) | `H00961` | `event` | — | 373 |
| [L03326 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L481) | `H00966` | — | `useRealtime` | 484 |
| [L03327 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L483) | `H00966` | `value` | `setRetried` | 483 |
| [L03328 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L488) | `H00966` | — | `useState` | 488 |
| [L03329 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L512) | `H00966` | — | `useEffect` | 529 |
| [L03330 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L522) | `H00966` | `data` | `roomUtilitiesApi .list(propertyId, month, controller.signal) .then` | 524 |
| [L03331 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L525) | `H00966` | `failure` | `roomUtilitiesApi .list(propertyId, month, controller.signal) .then(data => { if (!controller.signal.aborted) setLedger(data); }) .catch` | 527 |
| [L03332 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L528) | `H00966` | — | — | 528 |
| [L03333 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L532) | `H00966` | — | `useEffect` | 535 |
| [L03334 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L532) | `H00966` | — | — | 535 |
| [L03335 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L541) | `H00966` | — | `useMemo` | 541 |
| [L03336 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L544) | `H00966` | — | `useMemo` | 544 |
| [L03337 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L552) | `H00966` | — | `useEffect` | 565 |
| [L03338 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L564) | `H00966` | — | — | 564 |
| [L03339 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L570) | `H00966` | — | `useMemo` | 570 |
| [L03340 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L570) | `H00966` | `row` | `ledgerRows.map` | 570 |
| [L03341 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L579) | `H00966` | — | `useMemo` | 584 |
| [L03342 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L581) | `H00966` | `row` | `ledgerRows.filter` | 581 |
| [L03343 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L583) | `H00966` | `row` | `scoped.map` | 583 |
| [L03344 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L591) | `H00966` | — | `useMemo` | 604 |
| [L03345 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L593) | `H00966` | `row` | `ledgerRows.filter` | 603 |
| [L03346 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L610) | `H00966` | — | `useMemo` | 613 |
| [L03347 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L624) | `H00966` | `updates` | `useCallback` | 635 |
| [L03348 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L626) | `H00966` | `[key, value]` | `Object.entries(updates).forEach` | 632 |
| [L03349 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L648) | `H00966` | `actionLabel, onProceed` | `useCallback` | 668 |
| [L03350 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L681) | `H00977` | — | `guardNavigation` | 684 |
| [L03351 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L696) | `H00978` | — | `guardNavigation` | 702 |
| [L03352 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L707) | `H00979` | — | `guardNavigation` | 709 |
| [L03353 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L718) | `H00966` | `href` | `useCallback` | 720 |
| [L03354 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L719) | `H00966` | — | `guardNavigation` | 719 |
| [L03355 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L766) | `H00966` | `row, key, value` | `useCallback` | 774 |
| [L03356 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L770) | `H00966` | `previous` | `setEdits` | 773 |
| [L03357 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L783) | `H00966` | `event` | `useCallback` | 799 |
| [L03358 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L812) | `H00986` | `r` | `filteredRows.some` | 812 |
| [L03359 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L817) | `H00986` | `r` | `(isHidden ? ledgerRows : filteredRows).findIndex` | 817 |
| [L03360 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L822) | `H00986` | — | `requestAnimationFrame` | 827 |
| [L03361 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L840) | `H00987` | — | `requestAnimationFrame` | 840 |
| [L03362 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L869) | `H00988` | `item` | `batch.validItems.map` | 869 |
| [L03363 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L877) | `H00988` | `{ row, draft }` | `batch.validItems.map` | 877 |
| [L03364 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L885) | `H00988` | `previous` | `setEdits` | 886 |
| [L03365 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L886) | `H00988` | `[key]` | `Object.entries(previous).filter` | 886 |
| [L03366 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L892) | `H00988` | — | `setTimeout` | 892 |
| [L03367 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L912) | `H00966` | — | `useMemo` | 930 |
| [L03368 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L913) | `H00966` | `i` | `batch.invalidItems.filter` | 913 |
| [L03369 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L913) | `H00966` | `i` | `batch.invalidItems.filter(i => i.blockedByPrior).map` | 913 |
| [L03370 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L914) | `H00966` | `row` | `visibleRows.map` | 929 |
| [L03371 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1010) | `H00966` | `event` | — | 1010 |
| [L03372 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1012) | `H00966` | `item` | `properties.map` | 1016 |
| [L03373 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1029) | `H00966` | `event` | — | 1029 |
| [L03374 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1038) | `H00966` | `event` | — | 1038 |
| [L03375 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1041) | `H00966` | `value` | `floors.map` | 1045 |
| [L03376 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1054) | `H00966` | `event` | — | 1054 |
| [L03377 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1057) | `H00966` | `[id, number]` | `roomOptions.map` | 1061 |
| [L03378 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1074) | `H00966` | `event` | — | 1078 |
| [L03379 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1085) | `H00966` | — | — | 1088 |
| [L03380 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1100) | `H00966` | `event` | — | 1100 |
| [L03381 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1164) | `H00966` | — | — | 1164 |
| [L03382 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1164) | `H00966` | `v` | `setRetried` | 1164 |
| [L03383 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1207) | `H00966` | `idx` | `[1, 2, 3].map` | 1209 |
| [L03384 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1254) | `H00966` | `ctx` | `rowContexts.map` | 1273 |
| [L03385 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1287) | `H00966` | — | — | 1287 |
| [L03386 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1287) | `H00966` | `p` | `setPage` | 1287 |
| [L03387 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1296) | `H00966` | — | — | 1296 |
| [L03388 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1296) | `H00966` | `p` | `setPage` | 1296 |
| [L03389 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1338) | `H00966` | — | — | 1338 |
| [L03390 RoomUtilitiesPage.jsx](../../frontend/src/components/RoomUtilitiesPage.jsx#L1341) | `H00966` | — | — | 1341 |
| [L05493 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L62) | `H01856` | `r` | `rows .filter` | 62 |
| [L05494 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L64) | `H01856` | `k` | `selectableKeys.every` | 64 |
| [L05495 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L65) | `H01856` | `k` | `selectableKeys.some` | 65 |
| [L05496 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L73) | `H01856` | `event` | `useCallback` | 87 |
| [L05497 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L96) | `H01856` | `event, startRowIndex` | `useCallback` | 112 |
| [L05498 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L110) | `H01856` | `key, idx` | `targetKeys.map` | 110 |
| [L05499 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L129) | `H01856` | `el` | — | 129 |
| [L05500 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L131) | `H01856` | — | — | 131 |
| [L05501 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L145) | `H01856` | `row, rowIndex` | `rows.map` | 317 |
| [L05502 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L174) | `H01856` | — | — | 174 |
| [L05503 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L192) | `H01856` | — | — | 192 |
| [L05504 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L227) | `H01856` | — | — | 227 |
| [L05505 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L279) | `H01856` | `e` | — | 279 |
| [L05506 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L281) | `H01856` | `e` | — | 281 |
| [L05507 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L324) | `H01856` | `row` | `rows.map` | 409 |
| [L05508 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L343) | `H01856` | — | — | 343 |
| [L05509 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L367) | `H01856` | — | — | 367 |
| [L05510 ElectricityReadingTable.jsx](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L390) | `H01856` | `e` | — | 390 |
| [L05511 UtilityFilters.jsx](../../frontend/src/components/utilities/UtilityFilters.jsx#L53) | `H01859` | `e` | — | 53 |
| [L05512 UtilityFilters.jsx](../../frontend/src/components/utilities/UtilityFilters.jsx#L61) | `H01859` | `e` | — | 61 |
| [L05513 UtilityFilters.jsx](../../frontend/src/components/utilities/UtilityFilters.jsx#L64) | `H01859` | `f` | `sortedFloors.map` | 68 |
| [L05514 UtilityFilters.jsx](../../frontend/src/components/utilities/UtilityFilters.jsx#L75) | `H01859` | `e` | — | 75 |
| [L05515 UtilityFilters.jsx](../../frontend/src/components/utilities/UtilityFilters.jsx#L77) | `H01859` | `opt` | `STATUS_OPTIONS.map` | 81 |
| [L05516 UtilityFilters.jsx](../../frontend/src/components/utilities/UtilityFilters.jsx#L89) | `H01859` | — | — | 89 |
| [L05517 UtilityFilters.jsx](../../frontend/src/components/utilities/UtilityFilters.jsx#L96) | `H01859` | — | — | 96 |
| [L05518 UtilityFilters.jsx](../../frontend/src/components/utilities/UtilityFilters.jsx#L104) | `H01859` | — | — | 104 |
| [L05519 UtilityHistoryDrawer.jsx](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L46) | `H01860` | — | `useEffect` | 60 |
| [L05520 UtilityHistoryDrawer.jsx](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L53) | `H01860` | `data` | `req .then` | 55 |
| [L05521 UtilityHistoryDrawer.jsx](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L56) | `H01860` | `err` | `req .then(data => { if (!controller.signal.aborted) setState({ loading: false, data, error: … }); }) .catch` | 58 |
| [L05522 UtilityHistoryDrawer.jsx](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L59) | `H01860` | — | — | 59 |
| [L05523 UtilityHistoryDrawer.jsx](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L79) | `H01860` | — | — | 79 |
| [L05524 UtilityHistoryDrawer.jsx](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L89) | `H01860` | — | — | 89 |
| [L05525 UtilityHistoryDrawer.jsx](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L119) | `H01860` | `item` | `readings.map` | 152 |
| [L05526 UtilityHistoryDrawer.jsx](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L161) | `H01860` | `log` | `logs.map` | 178 |
| [L05527 UtilityMeterBaselineModal.jsx](../../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx#L108) | `H01861` | — | — | 112 |
| [L05528 UtilityMeterBaselineModal.jsx](../../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx#L122) | `H01861` | — | — | 126 |
| [L05529 UtilityMeterBaselineModal.jsx](../../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx#L146) | `H01861` | `e` | — | 146 |
| [L05530 UtilityMeterBaselineModal.jsx](../../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx#L160) | `H01861` | `e` | — | 160 |
| [L05531 UtilityMeterBaselineModal.jsx](../../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx#L173) | `H01861` | `e` | — | 173 |
| [L05532 UtilityMeterBaselineModal.jsx](../../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx#L191) | `H01861` | `e` | — | 191 |
| [L05533 UtilityNotifyReadingsModal.jsx](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L57) | `H01864` | `r` | `finalizedRows.map` | 57 |
| [L05534 UtilityNotifyReadingsModal.jsx](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L95) | `H01863` | `row` | `finalizedRows.map` | 115 |
| [L05535 UtilityNotifyReadingsModal.jsx](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L149) | `H01863` | `item, idx` | `(result.items &#124;&#124; []).map` | 159 |
| [L05536 UtilityPeriodBanner.jsx](../../frontend/src/components/utilities/UtilityPeriodBanner.jsx#L50) | `H01865` | `e` | — | 50 |
| [L05537 UtilityPeriodBanner.jsx](../../frontend/src/components/utilities/UtilityPeriodBanner.jsx#L69) | `H01865` | `e` | — | 69 |
| [L05538 UtilityPeriodBanner.jsx](../../frontend/src/components/utilities/UtilityPeriodBanner.jsx#L71) | `H01865` | `p` | `properties.map` | 76 |
| [L05539 UtilityPeriodFilters.jsx](../../frontend/src/components/utilities/UtilityPeriodFilters.jsx#L58) | `H01866` | `e` | — | 58 |
| [L05540 UtilityPeriodFilters.jsx](../../frontend/src/components/utilities/UtilityPeriodFilters.jsx#L60) | `H01866` | `p` | `properties.map` | 65 |
| [L05541 UtilityPeriodFilters.jsx](../../frontend/src/components/utilities/UtilityPeriodFilters.jsx#L79) | `H01866` | `e` | — | 79 |
| [L05542 UtilityPeriodFilters.jsx](../../frontend/src/components/utilities/UtilityPeriodFilters.jsx#L87) | `H01866` | `e` | — | 87 |
| [L05543 UtilityPeriodFilters.jsx](../../frontend/src/components/utilities/UtilityPeriodFilters.jsx#L89) | `H01866` | `f` | `sortedFloors.map` | 93 |
| [L05544 UtilityPeriodFilters.jsx](../../frontend/src/components/utilities/UtilityPeriodFilters.jsx#L102) | `H01866` | `e` | — | 102 |
| [L05545 UtilityPeriodFilters.jsx](../../frontend/src/components/utilities/UtilityPeriodFilters.jsx#L104) | `H01866` | `opt` | `STATUS_OPTIONS.map` | 108 |
| [L05546 UtilityPeriodFilters.jsx](../../frontend/src/components/utilities/UtilityPeriodFilters.jsx#L121) | `H01866` | `e` | — | 121 |
| [L05547 UtilityPeriodFilters.jsx](../../frontend/src/components/utilities/UtilityPeriodFilters.jsx#L132) | `H01866` | `e` | — | 132 |
| [L05548 UtilityStatistics.jsx](../../frontend/src/components/utilities/UtilityStatistics.jsx#L50) | `H01868` | `item` | `items.map` | 70 |
| [L05549 UtilityStatistics.jsx](../../frontend/src/components/utilities/UtilityStatistics.jsx#L59) | `H01868` | — | — | 59 |
| [L05550 WaterCalculationMethodSelector.jsx](../../frontend/src/components/utilities/WaterCalculationMethodSelector.jsx#L57) | `H01871` | `opt` | `METHOD_OPTIONS.find` | 57 |
| [L05551 WaterCalculationMethodSelector.jsx](../../frontend/src/components/utilities/WaterCalculationMethodSelector.jsx#L62) | `H01871` | `opt` | `METHOD_OPTIONS.map` | 88 |
| [L05552 WaterCalculationMethodSelector.jsx](../../frontend/src/components/utilities/WaterCalculationMethodSelector.jsx#L76) | `H01871` | — | — | 76 |
| [L05553 WaterCalculationMethodSelector.jsx](../../frontend/src/components/utilities/WaterCalculationMethodSelector.jsx#L103) | `H01871` | `e` | — | 103 |
| [L05554 WaterCalculationMethodSelector.jsx](../../frontend/src/components/utilities/WaterCalculationMethodSelector.jsx#L127) | `H01871` | `e` | — | 127 |
| [L05555 WaterFixedFeeTable.jsx](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L34) | `H01872` | `r` | `rows .filter` | 34 |
| [L05556 WaterFixedFeeTable.jsx](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L36) | `H01872` | `k` | `selectableKeys.every` | 36 |
| [L05557 WaterFixedFeeTable.jsx](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L37) | `H01872` | `k` | `selectableKeys.some` | 37 |
| [L05558 WaterFixedFeeTable.jsx](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L51) | `H01872` | `el` | — | 51 |
| [L05559 WaterFixedFeeTable.jsx](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L53) | `H01872` | — | — | 53 |
| [L05560 WaterFixedFeeTable.jsx](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L66) | `H01872` | `row` | `rows.map` | 125 |
| [L05561 WaterFixedFeeTable.jsx](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L83) | `H01872` | — | — | 83 |
| [L05562 WaterFixedFeeTable.jsx](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L132) | `H01872` | `row` | `rows.map` | 165 |
| [L05563 WaterFixedFeeTable.jsx](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L144) | `H01872` | — | — | 144 |
| [L05564 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L62) | `H01874` | `r` | `rows .filter` | 62 |
| [L05565 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L64) | `H01874` | `k` | `selectableKeys.every` | 64 |
| [L05566 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L65) | `H01874` | `k` | `selectableKeys.some` | 65 |
| [L05567 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L73) | `H01874` | `event` | `useCallback` | 87 |
| [L05568 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L96) | `H01874` | `event, startRowIndex` | `useCallback` | 112 |
| [L05569 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L110) | `H01874` | `key, idx` | `targetKeys.map` | 110 |
| [L05570 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L128) | `H01874` | `el` | — | 128 |
| [L05571 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L130) | `H01874` | — | — | 130 |
| [L05572 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L144) | `H01874` | `row, rowIndex` | `rows.map` | 317 |
| [L05573 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L174) | `H01874` | — | — | 174 |
| [L05574 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L192) | `H01874` | — | — | 192 |
| [L05575 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L227) | `H01874` | — | — | 227 |
| [L05576 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L276) | `H01874` | `e` | — | 276 |
| [L05577 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L278) | `H01874` | `e` | — | 278 |
| [L05578 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L324) | `H01874` | `row` | `rows.map` | 406 |
| [L05579 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L343) | `H01874` | — | — | 343 |
| [L05580 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L367) | `H01874` | — | — | 367 |
| [L05581 WaterMeterReadingTable.jsx](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L390) | `H01874` | `e` | — | 390 |
| [L05582 WaterPerPersonTable.jsx](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L34) | `H01877` | `r` | `rows .filter` | 34 |
| [L05583 WaterPerPersonTable.jsx](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L36) | `H01877` | `k` | `selectableKeys.every` | 36 |
| [L05584 WaterPerPersonTable.jsx](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L37) | `H01877` | `k` | `selectableKeys.some` | 37 |
| [L05585 WaterPerPersonTable.jsx](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L51) | `H01877` | `el` | — | 51 |
| [L05586 WaterPerPersonTable.jsx](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L53) | `H01877` | — | — | 53 |
| [L05587 WaterPerPersonTable.jsx](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L66) | `H01877` | `row` | `rows.map` | 133 |
| [L05588 WaterPerPersonTable.jsx](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L84) | `H01877` | — | — | 84 |
| [L05589 WaterPerPersonTable.jsx](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L140) | `H01877` | `row` | `rows.map` | 174 |
| [L05590 WaterPerPersonTable.jsx](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L153) | `H01877` | — | — | 153 |
| [L06189 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L78) | `H02098` | — | `useState` | 78 |
| [L06190 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L105) | `H02098` | — | `useEffect` | 105 |
| [L06191 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L105) | `H02098` | — | — | 105 |
| [L06192 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L108) | `H02098` | — | `useEffect` | 124 |
| [L06193 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L110) | `H02098` | `prev` | `setPropsState` | 110 |
| [L06194 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L113) | `H02098` | `data` | `hostApi .rooms(controller.signal, urlPropertyId &#124;&#124; undefined) .then` | 117 |
| [L06195 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L118) | `H02098` | `err` | `hostApi .rooms(controller.signal, urlPropertyId &#124;&#124; undefined) .then(data => { if (!controller.signal.aborted) { setPropsState({ loading: false, pr` | 122 |
| [L06196 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L123) | `H02098` | — | — | 123 |
| [L06197 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L131) | `H02098` | — | `useMemo` | 140 |
| [L06198 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L136) | `H02098` | `p` | `list.find` | 136 |
| [L06199 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L137) | `H02098` | `p` | `list.find` | 137 |
| [L06200 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L145) | `H02098` | — | `useEffect` | 149 |
| [L06201 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L152) | `H02098` | — | `useEffect` | 175 |
| [L06202 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L160) | `H02098` | `data` | `utilitiesApi .electricityLedger(activePropertyId, month, controller.signal) .then` | 168 |
| [L06203 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L164) | `H02098` | `r` | `(data.rows &#124;&#124; []).find` | 164 |
| [L06204 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L169) | `H02098` | `err` | `utilitiesApi .electricityLedger(activePropertyId, month, controller.signal) .then(data => { if (!controller.signal.aborted) { setLedgerState({ loa` | 173 |
| [L06205 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L174) | `H02098` | — | — | 174 |
| [L06206 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L181) | `H02098` | — | `useMemo` | 181 |
| [L06207 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L184) | `H02098` | — | `useEffect` | 197 |
| [L06208 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L196) | `H02098` | — | — | 196 |
| [L06209 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L202) | `H02098` | — | `useMemo` | 202 |
| [L06210 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L202) | `H02098` | `r` | `rows.map` | 202 |
| [L06211 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L211) | `H02098` | — | `useMemo` | 232 |
| [L06212 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L213) | `H02098` | `row` | `rows.filter` | 231 |
| [L06213 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L243) | `H02098` | `actionLabel, proceed` | `useCallback` | 263 |
| [L06214 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L276) | `H02106` | — | `guardUnsaved` | 283 |
| [L06215 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L295) | `H02107` | — | `guardUnsaved` | 301 |
| [L06216 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L311) | `H02098` | `key, value` | `useCallback` | 322 |
| [L06217 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L312) | `H02098` | `prev` | `setEdits` | 312 |
| [L06218 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L313) | `H02098` | `prev` | `setSelectedKeys` | 321 |
| [L06219 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L331) | `H02098` | `pairs` | `useCallback` | 345 |
| [L06220 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L332) | `H02098` | `prev` | `setEdits` | 338 |
| [L06221 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L334) | `H02098` | `[key, val]` | `pairs.forEach` | 336 |
| [L06222 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L339) | `H02098` | `prev` | `setSelectedKeys` | 343 |
| [L06223 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L341) | `H02098` | `[key]` | `pairs.forEach` | 341 |
| [L06224 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L356) | `H02098` | `key` | `useCallback` | 363 |
| [L06225 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L357) | `H02098` | `prev` | `setSelectedKeys` | 362 |
| [L06226 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L372) | `H02098` | `keys, select` | `useCallback` | 378 |
| [L06227 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L373) | `H02098` | `prev` | `setSelectedKeys` | 377 |
| [L06228 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L375) | `H02098` | `k` | `keys.forEach` | 375 |
| [L06229 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L385) | `H02098` | — | `useMemo` | 394 |
| [L06230 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L404) | `H02098` | `includeSavedUnchanged, preferSelected = true` | `useCallback` | 428 |
| [L06231 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L415) | `H02098` | `item` | `eligible.filter` | 415 |
| [L06232 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L419) | `H02098` | `{ row, ev }` | `chosen.map` | 425 |
| [L06233 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L426) | `H02098` | `{ key }` | `chosen.map` | 426 |
| [L06234 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L461) | `H02114` | `prev` | `setEdits` | 461 |
| [L06235 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L461) | `H02114` | `[k]` | `Object.entries(prev).filter` | 461 |
| [L06236 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L462) | `H02114` | `prev` | `setSelectedKeys` | 466 |
| [L06237 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L464) | `H02114` | `k` | `keys.forEach` | 464 |
| [L06238 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L522) | `H02117` | `t` | `setReloadTick` | 522 |
| [L06239 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L545) | `H02098` | — | — | 545 |
| [L06240 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L552) | `H02098` | — | — | 552 |
| [L06241 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L557) | `H02098` | `r` | `rows.filter` | 557 |
| [L06242 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L559) | `H02098` | `row` | `rows.some` | 559 |
| [L06243 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L582) | `H02098` | `r` | `rows.some` | 582 |
| [L06244 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L586) | `H02098` | — | — | 586 |
| [L06245 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L597) | `H02098` | — | — | 597 |
| [L06246 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L604) | `H02098` | — | — | 604 |
| [L06247 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L642) | `H02098` | — | — | 642 |
| [L06248 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L642) | `H02098` | `t` | `setReloadTick` | 642 |
| [L06249 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L672) | `H02098` | — | — | 676 |
| [L06250 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L692) | `H02098` | `row, kind` | — | 692 |
| [L06251 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L704) | `H02098` | — | — | 704 |
| [L06252 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L705) | `H02098` | — | — | 705 |
| [L06253 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L722) | `H02098` | — | — | 722 |
| [L06254 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L733) | `H02098` | — | — | 733 |
| [L06255 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L744) | `H02098` | `r` | `rows.filter` | 744 |
| [L06256 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L745) | `H02098` | — | — | 745 |
| [L06257 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L746) | `H02098` | `res` | — | 750 |
| [L06258 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L756) | `H02098` | — | — | 756 |
| [L06259 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L768) | `H02098` | `e` | — | 768 |
| [L06260 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L773) | `H02098` | — | — | 773 |
| [L06261 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L780) | `H02098` | — | — | 784 |
| [L06262 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L794) | `H02098` | — | — | 794 |
| [L06263 ElectricityManagementPage.jsx](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L797) | `H02098` | — | — | 797 |
| [L06264 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L68) | `H02118` | — | `useEffect` | 84 |
| [L06265 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L70) | `H02118` | `prev` | `setPropsState` | 70 |
| [L06266 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L73) | `H02118` | `data` | `hostApi .rooms(controller.signal, urlPropertyId &#124;&#124; undefined) .then` | 77 |
| [L06267 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L78) | `H02118` | `err` | `hostApi .rooms(controller.signal, urlPropertyId &#124;&#124; undefined) .then(data => { if (!controller.signal.aborted) { setPropsState({ loading: false, pr` | 82 |
| [L06268 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L83) | `H02118` | — | — | 83 |
| [L06269 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L91) | `H02118` | — | `useMemo` | 100 |
| [L06270 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L96) | `H02118` | `p` | `list.find` | 96 |
| [L06271 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L97) | `H02118` | `p` | `list.find` | 97 |
| [L06272 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L105) | `H02118` | — | `useEffect` | 109 |
| [L06273 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L112) | `H02118` | — | `useEffect` | 138 |
| [L06274 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L118) | `H02118` | `data` | `utilitiesApi .getConfig(activePropertyId, null, controller.signal) .then` | 131 |
| [L06275 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L132) | `H02118` | `err` | `utilitiesApi .getConfig(activePropertyId, null, controller.signal) .then(data => { if (controller.signal.aborted) return; setConfigState({ loading` | 136 |
| [L06276 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L137) | `H02118` | — | — | 137 |
| [L06277 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L218) | `H02118` | — | — | 218 |
| [L06278 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L225) | `H02118` | — | — | 225 |
| [L06279 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L274) | `H02118` | `e` | — | 278 |
| [L06280 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L280) | `H02118` | `p` | `propsState.properties.map` | 285 |
| [L06281 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L297) | `H02118` | `e` | — | 300 |
| [L06282 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L299) | `H02118` | `prev` | `setErrors` | 299 |
| [L06283 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L327) | `H02118` | `e` | — | 330 |
| [L06284 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L329) | `H02118` | `prev` | `setErrors` | 329 |
| [L06285 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L396) | `H02118` | `item` | `configData.history .filter` | 396 |
| [L06286 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L397) | `H02118` | `item` | `configData.history .filter(item => item.electricityUnitPrice != null) .map` | 405 |
| [L06287 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L413) | `H02118` | — | — | 413 |
| [L06288 ElectricitySettingsPage.jsx](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L432) | `H02118` | — | — | 432 |
| [L06798 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L77) | `H02284` | — | `useEffect` | 93 |
| [L06799 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L79) | `H02284` | `prev` | `setPropsState` | 79 |
| [L06800 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L82) | `H02284` | `data` | `hostApi .rooms(controller.signal, urlPropertyId &#124;&#124; undefined) .then` | 86 |
| [L06801 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L87) | `H02284` | `err` | `hostApi .rooms(controller.signal, urlPropertyId &#124;&#124; undefined) .then(data => { if (!controller.signal.aborted) { setPropsState({ loading: false, pr` | 91 |
| [L06802 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L92) | `H02284` | — | — | 92 |
| [L06803 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L100) | `H02284` | — | `useMemo` | 109 |
| [L06804 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L105) | `H02284` | `p` | `list.find` | 105 |
| [L06805 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L106) | `H02284` | `p` | `list.find` | 106 |
| [L06806 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L114) | `H02284` | — | `useEffect` | 118 |
| [L06807 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L121) | `H02284` | — | `useEffect` | 153 |
| [L06808 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L127) | `H02284` | `data` | `utilitiesApi .getConfig(activePropertyId, null, controller.signal) .then` | 146 |
| [L06809 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L147) | `H02284` | `err` | `utilitiesApi .getConfig(activePropertyId, null, controller.signal) .then(data => { if (controller.signal.aborted) return; setConfigState({ loading` | 151 |
| [L06810 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L152) | `H02284` | — | — | 152 |
| [L06811 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L241) | `H02284` | — | — | 241 |
| [L06812 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L248) | `H02284` | — | — | 248 |
| [L06813 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L296) | `H02284` | `e` | — | 300 |
| [L06814 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L302) | `H02284` | `p` | `propsState.properties.map` | 307 |
| [L06815 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L353) | `H02284` | `e` | — | 356 |
| [L06816 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L355) | `H02284` | `prev` | `setErrors` | 355 |
| [L06817 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L373) | `H02284` | `e` | — | 376 |
| [L06818 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L375) | `H02284` | `prev` | `setErrors` | 375 |
| [L06819 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L412) | `H02284` | `m` | — | 415 |
| [L06820 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L414) | `H02284` | `prev` | `setErrors` | 414 |
| [L06821 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L416) | `H02284` | `val` | — | 419 |
| [L06822 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L418) | `H02284` | `prev` | `setErrors` | 418 |
| [L06823 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L480) | `H02284` | `item` | `configData.history.map` | 493 |
| [L06824 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L503) | `H02284` | — | — | 503 |
| [L06825 UtilityConfigurationPage.jsx](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L528) | `H02284` | — | — | 528 |
| [L06826 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L82) | `H02290` | — | `useState` | 82 |
| [L06827 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L109) | `H02290` | — | `useEffect` | 109 |
| [L06828 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L109) | `H02290` | — | — | 109 |
| [L06829 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L112) | `H02290` | — | `useEffect` | 128 |
| [L06830 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L114) | `H02290` | `prev` | `setPropsState` | 114 |
| [L06831 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L117) | `H02290` | `data` | `hostApi .rooms(controller.signal, urlPropertyId &#124;&#124; undefined) .then` | 121 |
| [L06832 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L122) | `H02290` | `err` | `hostApi .rooms(controller.signal, urlPropertyId &#124;&#124; undefined) .then(data => { if (!controller.signal.aborted) { setPropsState({ loading: false, pr` | 126 |
| [L06833 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L127) | `H02290` | — | — | 127 |
| [L06834 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L135) | `H02290` | — | `useMemo` | 144 |
| [L06835 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L140) | `H02290` | `p` | `list.find` | 140 |
| [L06836 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L141) | `H02290` | `p` | `list.find` | 141 |
| [L06837 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L149) | `H02290` | — | `useEffect` | 153 |
| [L06838 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L156) | `H02290` | — | `useEffect` | 183 |
| [L06839 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L164) | `H02290` | `data` | `utilitiesApi .waterLedger(activePropertyId, month, controller.signal) .then` | 176 |
| [L06840 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L168) | `H02290` | `row` | `(data.rows &#124;&#124; []) .filter` | 169 |
| [L06841 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L172) | `H02290` | `r` | `(data.rows &#124;&#124; []).find` | 172 |
| [L06842 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L177) | `H02290` | `err` | `utilitiesApi .waterLedger(activePropertyId, month, controller.signal) .then(data => { if (!controller.signal.aborted) { setLedgerState({ loading:` | 181 |
| [L06843 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L182) | `H02290` | — | — | 182 |
| [L06844 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L187) | `H02290` | `row` | `rows.some` | 187 |
| [L06845 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L190) | `H02290` | — | `useMemo` | 190 |
| [L06846 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L193) | `H02290` | — | `useEffect` | 206 |
| [L06847 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L205) | `H02290` | — | — | 205 |
| [L06848 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L211) | `H02290` | — | `useMemo` | 211 |
| [L06849 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L211) | `H02290` | `r` | `rows.map` | 211 |
| [L06850 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L220) | `H02290` | — | `useMemo` | 243 |
| [L06851 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L222) | `H02290` | `row` | `rows.filter` | 242 |
| [L06852 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L254) | `H02290` | `actionLabel, proceed` | `useCallback` | 274 |
| [L06853 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L287) | `H02298` | — | `guardUnsaved` | 294 |
| [L06854 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L306) | `H02299` | — | `guardUnsaved` | 312 |
| [L06855 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L322) | `H02290` | `key, value` | `useCallback` | 330 |
| [L06856 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L323) | `H02290` | `prev` | `setEdits` | 323 |
| [L06857 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L324) | `H02290` | `prev` | `setSelectedKeys` | 329 |
| [L06858 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L339) | `H02290` | `pairs` | `useCallback` | 353 |
| [L06859 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L340) | `H02290` | `prev` | `setEdits` | 346 |
| [L06860 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L342) | `H02290` | `[key, val]` | `pairs.forEach` | 344 |
| [L06861 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L347) | `H02290` | `prev` | `setSelectedKeys` | 351 |
| [L06862 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L349) | `H02290` | `[key]` | `pairs.forEach` | 349 |
| [L06863 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L364) | `H02290` | `key` | `useCallback` | 371 |
| [L06864 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L365) | `H02290` | `prev` | `setSelectedKeys` | 370 |
| [L06865 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L380) | `H02290` | `keys, select` | `useCallback` | 386 |
| [L06866 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L381) | `H02290` | `prev` | `setSelectedKeys` | 385 |
| [L06867 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L383) | `H02290` | `k` | `keys.forEach` | 383 |
| [L06868 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L393) | `H02290` | — | `useMemo` | 406 |
| [L06869 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L416) | `H02290` | `includeSavedUnchanged, preferSelected = true` | `useCallback` | 443 |
| [L06870 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L431) | `H02290` | `item` | `eligible.filter` | 431 |
| [L06871 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L434) | `H02290` | `{ row, currentReading }` | `chosen.map` | 440 |
| [L06872 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L441) | `H02290` | `{ key }` | `chosen.map` | 441 |
| [L06873 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L476) | `H02306` | `prev` | `setEdits` | 476 |
| [L06874 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L476) | `H02306` | `[k]` | `Object.entries(prev).filter` | 476 |
| [L06875 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L477) | `H02306` | `prev` | `setSelectedKeys` | 481 |
| [L06876 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L479) | `H02306` | `k` | `keys.forEach` | 479 |
| [L06877 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L537) | `H02309` | `t` | `setReloadTick` | 537 |
| [L06878 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L560) | `H02290` | — | — | 560 |
| [L06879 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L567) | `H02290` | — | — | 567 |
| [L06880 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L573) | `H02290` | `row` | `rows.some` | 573 |
| [L06881 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L574) | `H02290` | `row` | `rows.some` | 574 |
| [L06882 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L583) | `H02290` | `method` | `Object.keys(WATER_METHOD_META).map` | 585 |
| [L06883 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L584) | `H02290` | `row` | `filteredRows.filter` | 584 |
| [L06884 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L585) | `H02290` | `group` | `Object.keys(WATER_METHOD_META).map(method => ({ method, rows: filteredRows.filter(row => row.calculationMethod === method), })).filter` | 585 |
| [L06885 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L602) | `H02290` | — | — | 602 |
| [L06886 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L603) | `H02290` | — | — | 603 |
| [L06887 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L623) | `H02290` | `r` | `rows.some` | 623 |
| [L06888 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L627) | `H02290` | — | — | 627 |
| [L06889 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L638) | `H02290` | — | — | 638 |
| [L06890 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L645) | `H02290` | — | — | 645 |
| [L06891 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L669) | `H02290` | — | — | 669 |
| [L06892 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L669) | `H02290` | `t` | `setReloadTick` | 669 |
| [L06893 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L711) | `H02290` | — | — | 715 |
| [L06894 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L722) | `H02290` | `{ method, rows: groupRows }, index` | `waterGroups.map` | 743 |
| [L06895 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L738) | `H02290` | `row, kind` | — | 738 |
| [L06896 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L756) | `H02290` | — | — | 756 |
| [L06897 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L766) | `H02290` | — | — | 766 |
| [L06898 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L776) | `H02290` | `r` | `rows.filter` | 776 |
| [L06899 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L777) | `H02290` | — | — | 777 |
| [L06900 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L778) | `H02290` | `res` | — | 782 |
| [L06901 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L787) | `H02290` | — | — | 787 |
| [L06902 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L799) | `H02290` | `e` | — | 799 |
| [L06903 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L804) | `H02290` | — | — | 804 |
| [L06904 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L811) | `H02290` | — | — | 815 |
| [L06905 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L824) | `H02290` | — | — | 824 |
| [L06906 WaterManagementPage.jsx](../../frontend/src/pages/host/WaterManagementPage.jsx#L827) | `H02290` | — | — | 827 |
| [L06907 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L73) | `H02310` | — | `useEffect` | 89 |
| [L06908 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L75) | `H02310` | `prev` | `setPropsState` | 75 |
| [L06909 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L78) | `H02310` | `data` | `hostApi .rooms(controller.signal, urlPropertyId &#124;&#124; undefined) .then` | 82 |
| [L06910 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L83) | `H02310` | `err` | `hostApi .rooms(controller.signal, urlPropertyId &#124;&#124; undefined) .then(data => { if (!controller.signal.aborted) { setPropsState({ loading: false, pr` | 87 |
| [L06911 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L88) | `H02310` | — | — | 88 |
| [L06912 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L96) | `H02310` | — | `useMemo` | 105 |
| [L06913 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L101) | `H02310` | `p` | `list.find` | 101 |
| [L06914 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L102) | `H02310` | `p` | `list.find` | 102 |
| [L06915 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L110) | `H02310` | — | `useEffect` | 114 |
| [L06916 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L117) | `H02310` | — | `useEffect` | 141 |
| [L06917 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L123) | `H02310` | `data` | `utilitiesApi .getConfig(activePropertyId, null, controller.signal) .then` | 134 |
| [L06918 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L135) | `H02310` | `err` | `utilitiesApi .getConfig(activePropertyId, null, controller.signal) .then(data => { if (controller.signal.aborted) return; setConfigState({ loading` | 139 |
| [L06919 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L140) | `H02310` | — | — | 140 |
| [L06920 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L237) | `H02310` | — | — | 237 |
| [L06921 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L244) | `H02310` | — | — | 244 |
| [L06922 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L293) | `H02310` | `e` | — | 297 |
| [L06923 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L299) | `H02310` | `p` | `propsState.properties.map` | 304 |
| [L06924 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L316) | `H02310` | `e` | — | 319 |
| [L06925 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L318) | `H02310` | `prev` | `setErrors` | 318 |
| [L06926 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L346) | `H02310` | `m` | — | 349 |
| [L06927 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L348) | `H02310` | `prev` | `setErrors` | 348 |
| [L06928 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L350) | `H02310` | `val` | — | 353 |
| [L06929 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L352) | `H02310` | `prev` | `setErrors` | 352 |
| [L06930 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L354) | `H02310` | `val` | — | 357 |
| [L06931 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L356) | `H02310` | `prev` | `setErrors` | 356 |
| [L06932 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L418) | `H02310` | `item` | `configData.history .filter` | 418 |
| [L06933 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L419) | `H02310` | `item` | `configData.history .filter(item => item.waterCalculationMethod != null) .map` | 438 |
| [L06934 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L446) | `H02310` | — | — | 446 |
| [L06935 WaterSettingsPage.jsx](../../frontend/src/pages/host/WaterSettingsPage.jsx#L475) | `H02310` | — | — | 475 |
| [L08346 room-utilities.js](../../frontend/src/services/room-utilities.js#L17) | `H03337` | `part` | `parts.find` | 17 |
| [L08347 room-utilities.js](../../frontend/src/services/room-utilities.js#L17) | `H03337` | `part` | `parts.find` | 17 |
| [L08348 room-utilities.js](../../frontend/src/services/room-utilities.js#L111) | `H03346` | `stay` | `row.stays.filter` | 111 |
| [L08349 room-utilities.js](../../frontend/src/services/room-utilities.js#L272) | `H03356` | `key` | `EDITABLE_KEYS.some` | 272 |
| [L08350 room-utilities.js](../../frontend/src/services/room-utilities.js#L311) | `H03358` | `candidate` | `allRows.find` | 318 |
| [L08351 room-utilities.js](../../frontend/src/services/room-utilities.js#L371) | `H03359` | `item` | `items.filter` | 371 |
| [L08352 room-utilities.js](../../frontend/src/services/room-utilities.js#L372) | `H03359` | `item` | `items.filter` | 372 |
| [L08444 utilities-v2.js](../../frontend/src/services/utilities-v2.js#L374) | `H03544` | `line` | `clipboardText .replace(/\r\n/g, …) .replace(/\r/g, …) .split(…) .map` | 374 |
| [L08445 utilities-v2.js](../../frontend/src/services/utilities-v2.js#L375) | `H03544` | `line` | `clipboardText .replace(/\r\n/g, …) .replace(/\r/g, …) .split(…) .map(line => line.split(…)[0].trim().replace(…, …)) .filter` | 375 |
| [L08446 utilities-v2.js](../../frontend/src/services/utilities-v2.js#L377) | `H03544` | `val` | `lines.every` | 377 |
| [L09297 room-utilities.test.js](../../frontend/tests/room-utilities.test.js#L21) | — | — | `test` | 35 |
| [L09298 room-utilities.test.js](../../frontend/tests/room-utilities.test.js#L42) | — | — | `test` | 49 |
| [L09299 room-utilities.test.js](../../frontend/tests/room-utilities.test.js#L51) | — | — | `test` | 61 |
| [L09300 room-utilities.test.js](../../frontend/tests/room-utilities.test.js#L63) | — | — | `test` | 74 |
| [L09301 room-utilities.test.js](../../frontend/tests/room-utilities.test.js#L76) | — | — | `test` | 84 |
| [L09302 room-utilities.test.js](../../frontend/tests/room-utilities.test.js#L86) | — | — | `test` | 127 |
| [L09303 room-utilities.test.js](../../frontend/tests/room-utilities.test.js#L117) | — | `i` | `batch.validItems.map` | 117 |
| [L09304 room-utilities.test.js](../../frontend/tests/room-utilities.test.js#L118) | — | `i` | `batch.invalidItems.map` | 118 |
| [L09305 room-utilities.test.js](../../frontend/tests/room-utilities.test.js#L119) | — | `i` | `batch.invalidItems.find` | 119 |
| [L09592 utilities-v2.test.js](../../frontend/tests/utilities-v2.test.js#L29) | — | — | `test` | 78 |
| [L09593 utilities-v2.test.js](../../frontend/tests/utilities-v2.test.js#L80) | — | — | `test` | 83 |
| [L09594 utilities-v2.test.js](../../frontend/tests/utilities-v2.test.js#L85) | — | — | `test` | 90 |
| [L09595 utilities-v2.test.js](../../frontend/tests/utilities-v2.test.js#L92) | — | — | `test` | 107 |
| [L09596 utilities-v2.test.js](../../frontend/tests/utilities-v2.test.js#L109) | — | — | `test` | 120 |
| [L09597 utilities-v2.test.js](../../frontend/tests/utilities-v2.test.js#L122) | — | — | `test` | 193 |
| [L10984 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L116) | `H04193` | — | `useState` | 116 |
| [L10985 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L154) | `H04193` | — | `useRealtimeResource` | 157 |
| [L10986 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L156) | `H04193` | `value` | `setReloadTick` | 156 |
| [L10987 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L168) | `H04193` | — | `useEffect` | 248 |
| [L10988 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L208) | `H04194` | `r` | `data.rows.map` | 208 |
| [L10989 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L216) | `H04194` | — | `clearUtilityDrafts(userId, propertyId!, month).catch` | 216 |
| [L10990 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L224) | `H04194` | `r` | `data.rows.find` | 224 |
| [L10991 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L245) | `H04193` | — | — | 247 |
| [L10992 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L252) | `H04193` | — | `useMemo` | 252 |
| [L10993 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L255) | `H04193` | — | `useMemo` | 255 |
| [L10994 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L258) | `H04193` | — | `useMemo` | 258 |
| [L10995 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L261) | `H04193` | — | `useMemo` | 261 |
| [L10996 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L265) | `H04193` | — | `useMemo` | 271 |
| [L10997 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L288) | `H04193` | `action: () => void` | `useCallback` | 294 |
| [L10998 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L290) | `H04193` | — | `setUnsavedAction` | 290 |
| [L10999 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L304) | `H04201` | — | `guardUnsaved` | 307 |
| [L11000 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L319) | `H04202` | — | `guardUnsaved` | 324 |
| [L11001 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L336) | `H04203` | — | `guardUnsaved` | 339 |
| [L11002 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L348) | `H04193` | `rowKey: string, patch: UtilityDraftPatch` | `useCallback` | 355 |
| [L11003 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L349) | `H04193` | `prev` | `setEdits` | 352 |
| [L11004 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L451) | `H04207` | `item` | `confirmItems.map` | 451 |
| [L11005 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L455) | `H04207` | `item` | `confirmItems.map` | 455 |
| [L11006 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L458) | `H04207` | `prev` | `setEdits` | 469 |
| [L11007 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L470) | `H04207` | `prev` | `setUnlockedKeys` | 474 |
| [L11008 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L516) | `H04208` | `r` | `filteredRows.findIndex` | 516 |
| [L11009 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L528) | `H04193` | `r` | `allRows.find` | 528 |
| [L11010 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L541) | `H04209` | `prev` | `setFilters` | 544 |
| [L11011 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L561) | `H04193` | — | — | 561 |
| [L11012 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L571) | `H04193` | — | — | 571 |
| [L11013 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L581) | `H04193` | — | — | 581 |
| [L11014 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L615) | `H04193` | `[key, label, value, color]` | `( [ […, …, stats.total, c.forestInk], […, …, stats.completed, …], […, …, stats.unrecorded, c.primary], […, …, stats.unsaved, …], ] as const ).map` | 635 |
| [L11015 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L625) | `H04193` | — | — | 628 |
| [L11016 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L627) | `H04193` | `prev` | `setFilters` | 627 |
| [L11017 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L651) | `H04193` | — | — | 651 |
| [L11018 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L661) | `H04193` | — | — | 661 |
| [L11019 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L680) | `H04193` | — | — | 683 |
| [L11020 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L703) | `H04193` | — | — | 703 |
| [L11021 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L703) | `H04193` | `prev` | `setReloadTick` | 703 |
| [L11022 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L738) | `H04193` | — | — | 738 |
| [L11023 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L752) | `H04193` | — | — | 752 |
| [L11024 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L763) | `H04193` | — | — | 763 |
| [L11025 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L772) | `H04193` | — | — | 772 |
| [L11026 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L772) | `H04193` | `prev` | `setReloadTick` | 772 |
| [L11027 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L783) | `H04193` | `item` | — | 783 |
| [L11028 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L788) | `H04193` | — | — | 788 |
| [L11029 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L789) | `H04193` | — | — | 789 |
| [L11030 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L793) | `H04193` | — | — | 798 |
| [L11031 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L794) | `H04193` | — | `guardUnsaved` | 797 |
| [L11032 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L796) | `H04193` | `prev` | `setReloadTick` | 796 |
| [L11033 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L819) | `H04193` | — | — | 822 |
| [L11034 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L827) | `H04193` | `{ item }` | — | 875 |
| [L11035 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L850) | `H04193` | — | — | 851 |
| [L11036 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L851) | `H04193` | `prev` | `setExpandedKey` | 851 |
| [L11037 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L853) | `H04193` | `patch` | — | 853 |
| [L11038 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L854) | `H04193` | — | — | 854 |
| [L11039 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L855) | `H04193` | — | — | 857 |
| [L11040 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L858) | `H04193` | — | — | 858 |
| [L11041 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L859) | `H04193` | — | — | 859 |
| [L11042 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L860) | `H04193` | — | — | 871 |
| [L11043 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L861) | `H04193` | `prev` | `setEdits` | 865 |
| [L11044 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L866) | `H04193` | `prev` | `setUnlockedKeys` | 870 |
| [L11045 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L872) | `H04193` | — | — | 872 |
| [L11046 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L894) | `H04193` | — | — | 897 |
| [L11047 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L911) | `H04193` | — | — | 911 |
| [L11048 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L920) | `H04193` | — | — | 920 |
| [L11049 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L931) | `H04193` | — | — | 931 |
| [L11050 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L932) | `H04193` | `isoDate` | — | 934 |
| [L11051 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L944) | `H04193` | — | — | 944 |
| [L11052 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L945) | `H04193` | — | — | 947 |
| [L11053 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L955) | `H04193` | — | — | 955 |
| [L11054 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L956) | `H04193` | — | — | 959 |
| [L11055 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L960) | `H04193` | — | — | 967 |
| [L11056 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L976) | `H04193` | — | — | 976 |
| [L11057 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L977) | `H04193` | — | — | 981 |
| [L11058 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L980) | `H04193` | `prev` | `setUnlockedKeys` | 980 |
| [L11059 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L991) | `H04193` | — | — | 991 |
| [L11060 utilities.tsx](../../mobile/src/app/host/utilities.tsx#L992) | `H04193` | — | — | 996 |
| [L12720 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L112) | `H04811` | — | — | 112 |
| [L12721 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L112) | `H04811` | `y` | `setYear` | 112 |
| [L12722 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L120) | `H04811` | — | — | 120 |
| [L12723 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L120) | `H04811` | `y` | `setYear` | 120 |
| [L12724 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L127) | `H04811` | `monthNum` | `[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map` | 180 |
| [L12725 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L145) | `H04811` | — | — | 148 |
| [L12726 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L186) | `H04811` | — | — | 189 |
| [L12727 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L255) | `H04812` | `iso` | `dates.map` | 277 |
| [L12728 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L266) | `H04812` | — | — | 269 |
| [L12729 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L352) | `H04814` | `r` | `rows.map` | 352 |
| [L12730 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L380) | `H04814` | `opt` | `statusOptions.map` | 392 |
| [L12731 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L387) | `H04814` | — | — | 387 |
| [L12732 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L387) | `H04814` | `prev` | `setDraft` | 387 |
| [L12733 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L403) | `H04814` | — | — | 403 |
| [L12734 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L403) | `H04814` | `prev` | `setDraft` | 403 |
| [L12735 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L409) | `H04814` | `floor` | `floors.map` | 421 |
| [L12736 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L416) | `H04814` | — | — | 416 |
| [L12737 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L416) | `H04814` | `prev` | `setDraft` | 416 |
| [L12738 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L433) | `H04814` | — | — | 433 |
| [L12739 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L433) | `H04814` | `prev` | `setDraft` | 433 |
| [L12740 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L439) | `H04814` | `room` | `uniqueRooms.map` | 453 |
| [L12741 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L446) | `H04814` | — | — | 446 |
| [L12742 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L446) | `H04814` | `prev` | `setDraft` | 446 |
| [L12743 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L463) | `H04814` | — | — | 463 |
| [L12744 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L470) | `H04814` | — | — | 473 |
| [L12745 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L517) | `H04815` | `sum, item` | `items.reduce` | 517 |
| [L12746 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L525) | `H04815` | — | — | 527 |
| [L12747 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L530) | `H04815` | — | — | 530 |
| [L12748 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L611) | `H04815` | `item` | `items.map` | 627 |
| [L12749 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L714) | `H04816` | — | — | 717 |
| [L12750 utilities-sheets.tsx](../../mobile/src/components/host/utilities-sheets.tsx#L737) | `H04816` | — | — | 740 |
| [L12751 utility-room-card.tsx](../../mobile/src/components/host/utility-room-card.tsx#L357) | `H04817` | `val` | — | 358 |
| [L12752 utility-room-card.tsx](../../mobile/src/components/host/utility-room-card.tsx#L376) | `H04817` | `val` | — | 377 |
| [L12753 utility-room-card.tsx](../../mobile/src/components/host/utility-room-card.tsx#L396) | `H04817` | `val` | — | 397 |
| [L12754 utility-room-card.tsx](../../mobile/src/components/host/utility-room-card.tsx#L424) | `H04817` | `opt` | `WATER_MODE_OPTIONS.map` | 439 |
| [L12755 utility-room-card.tsx](../../mobile/src/components/host/utility-room-card.tsx#L432) | `H04817` | — | — | 432 |
| [L12756 utility-room-card.tsx](../../mobile/src/components/host/utility-room-card.tsx#L452) | `H04817` | `val` | — | 453 |
| [L12757 utility-room-card.tsx](../../mobile/src/components/host/utility-room-card.tsx#L471) | `H04817` | `val` | — | 472 |
| [L12758 utility-room-card.tsx](../../mobile/src/components/host/utility-room-card.tsx#L493) | `H04817` | `val` | — | 494 |
| [L12759 utility-room-card.tsx](../../mobile/src/components/host/utility-room-card.tsx#L523) | `H04817` | `val` | — | 524 |
| [L13680 room-utilities.ts](../../mobile/src/services/room-utilities.ts#L203) | `H05694` | `p` | `parts.find` | 203 |
| [L13681 room-utilities.ts](../../mobile/src/services/room-utilities.ts#L204) | `H05694` | `p` | `parts.find` | 204 |
| [L13682 room-utilities.ts](../../mobile/src/services/room-utilities.ts#L283) | `H05700` | `item` | `WATER_MODE_OPTIONS.find` | 283 |
| [L13683 room-utilities.ts](../../mobile/src/services/room-utilities.ts#L402) | `H05709` | `stay` | `row.stays.filter` | 402 |
| [L13684 room-utilities.ts](../../mobile/src/services/room-utilities.ts#L453) | `H05711` | `key` | `EDITABLE_KEYS.some` | 453 |
| [L13685 room-utilities.ts](../../mobile/src/services/room-utilities.ts#L594) | `H05716` | `candidate` | `allRows.find` | 602 |
| [L13686 room-utilities.ts](../../mobile/src/services/room-utilities.ts#L658) | `H05717` | `item` | `items.filter` | 658 |
| [L13687 room-utilities.ts](../../mobile/src/services/room-utilities.ts#L659) | `H05717` | `item` | `items.filter` | 659 |
| [L13688 room-utilities.ts](../../mobile/src/services/room-utilities.ts#L723) | `H05720` | `a, b` | `[...set].sort` | 723 |
| [L13689 room-utilities.ts](../../mobile/src/services/room-utilities.ts#L744) | `H05721` | `row` | `rows.filter` | 765 |
| [L13690 room-utilities.ts](../../mobile/src/services/room-utilities.ts#L780) | `H05722` | `r` | `rows.findIndex` | 780 |
| [L14047 room-utilities.test.ts](../../mobile/tests/room-utilities.test.ts#L88) | — | — | `test` | 94 |
| [L14048 room-utilities.test.ts](../../mobile/tests/room-utilities.test.ts#L96) | — | — | `test` | 102 |
| [L14049 room-utilities.test.ts](../../mobile/tests/room-utilities.test.ts#L104) | — | — | `test` | 111 |
| [L14050 room-utilities.test.ts](../../mobile/tests/room-utilities.test.ts#L113) | — | — | `test` | 157 |
| [L14051 room-utilities.test.ts](../../mobile/tests/room-utilities.test.ts#L159) | — | — | `test` | 177 |
| [L14052 room-utilities.test.ts](../../mobile/tests/room-utilities.test.ts#L179) | — | — | `test` | 226 |
| [L14053 room-utilities.test.ts](../../mobile/tests/room-utilities.test.ts#L228) | — | — | `test` | 236 |
| [L14683 PropertyUtilityConfigService.java](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L161) | `H08452` | — | — | 173 |
| [L14684 PropertyUtilityConfigService.java](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L300) | `H08456` | `/*missing*/ p` | — | 300 |
| [L14685 PropertyUtilityConfigService.java](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L301) | `H08456` | — | — | 301 |
| [L14859 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L92) | `H08909` | `/*missing*/ target` | — | 92 |
| [L14860 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L92) | `H08909` | `/*missing*/ target` | — | 96 |
| [L14861 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L133) | `H08911` | `/*missing*/ target` | — | 133 |
| [L14862 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L134) | `H08911` | `/*missing*/ target` | — | 134 |
| [L14863 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L202) | `H08912` | `/*missing*/ value` | — | 202 |
| [L14864 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L203) | `H08912` | — | — | 203 |
| [L14865 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L221) | `H08912` | `/*missing*/ value` | — | 221 |
| [L14866 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L222) | `H08912` | `/*missing*/ value` | — | 222 |
| [L14867 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L224) | `H08912` | `/*missing*/ lease` | — | 224 |
| [L14868 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L226) | `H08912` | `/*missing*/ lease` | — | 226 |
| [L14869 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L246) | `H08913` | `/*missing*/ lease` | — | 247 |
| [L14870 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L253) | `H08913` | `/*missing*/ other` | — | 253 |
| [L14871 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L259) | `H08913` | `/*missing*/ lease` | — | 259 |
| [L14872 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L290) | `H08915` | `/*missing*/ target` | — | 290 |
| [L14873 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L314) | `H08916` | `/*missing*/ person` | — | 314 |
| [L14874 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L338) | `H08917` | `/*missing*/ row` | — | 338 |
| [L14875 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L349) | `H08918` | `/*missing*/ row` | — | 349 |
| [L14876 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L350) | `H08918` | `/*missing*/ row` | — | 357 |
| [L14877 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L428) | `H08921` | — | — | 428 |
| [L14878 RoomUtilityService.java](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L449) | `H08922` | `/*missing*/ person` | — | 449 |
| [L14977 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L304) | `H09120` | `/*missing*/ t` | — | 304 |
| [L14978 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L305) | `H09120` | `/*missing*/ t` | — | 305 |
| [L14979 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L416) | `H09122` | `/*missing*/ t` | — | 416 |
| [L14980 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L417) | `H09122` | `/*missing*/ t` | — | 417 |
| [L14981 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L527) | `H09123` | `/*missing*/ p` | — | 527 |
| [L14982 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L528) | `H09123` | — | — | 528 |
| [L14983 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L533) | `H09123` | `/*missing*/ r` | — | 533 |
| [L14984 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L534) | `H09123` | — | — | 534 |
| [L14985 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L559) | `H09123` | `/*missing*/ t` | — | 559 |
| [L14986 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L560) | `H09123` | — | — | 560 |
| [L14987 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L564) | `H09123` | `/*missing*/ c` | — | 564 |
| [L14988 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L565) | `H09123` | — | — | 565 |
| [L14989 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L575) | `H09123` | `/*missing*/ r` | — | 575 |
| [L14990 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L585) | `H09123` | `/*missing*/ r` | — | 585 |
| [L14991 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L632) | `H09124` | `/*missing*/ t` | — | 632 |
| [L14992 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L686) | `H09125` | `/*missing*/ t` | — | 686 |
| [L14993 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L744) | `H09126` | `/*missing*/ p` | — | 744 |
| [L14994 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L745) | `H09126` | — | — | 745 |
| [L14995 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L784) | `H09126` | `/*missing*/ b` | — | 788 |
| [L14996 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L805) | `H09127` | `/*missing*/ p` | — | 805 |
| [L14997 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L806) | `H09127` | — | — | 806 |
| [L14998 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L837) | `H09127` | `/*missing*/ t` | — | 837 |
| [L14999 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L838) | `H09127` | `/*missing*/ t` | — | 838 |
| [L15000 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L841) | `H09127` | `/*missing*/ lease` | — | 841 |
| [L15001 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L843) | `H09127` | `/*missing*/ lease` | — | 843 |
| [L15002 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L888) | `H09128` | `/*missing*/ lease` | — | 889 |
| [L15003 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L897) | `H09128` | `/*missing*/ other` | — | 897 |
| [L15004 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L915) | `H09128` | `/*missing*/ lease` | — | 915 |
| [L15005 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1027) | `H09129` | `/*missing*/ row` | — | 1027 |
| [L15006 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1030) | `H09129` | `/*missing*/ row` | — | 1030 |
| [L15007 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1031) | `H09129` | `/*missing*/ row` | — | 1031 |
| [L15008 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1133) | `H09136` | `/*missing*/ target` | — | 1133 |
| [L15009 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1154) | `H09136` | `/*missing*/ row` | — | 1154 |
| [L15010 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1162) | `H09136` | `/*missing*/ row` | — | 1162 |
| [L15011 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1276) | `H09139` | `/*missing*/ row` | — | 1276 |
| [L15012 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1277) | `H09139` | `/*missing*/ row` | — | 1277 |
| [L15013 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1278) | `H09139` | `/*missing*/ row` | — | 1278 |
| [L15014 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1279) | `H09139` | `/*missing*/ row` | — | 1280 |
| [L15015 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1289) | `H09139` | `/*missing*/ b` | — | 1289 |
| [L15016 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1290) | `H09139` | `/*missing*/ b` | — | 1290 |
| [L15017 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1291) | `H09139` | `/*missing*/ b` | — | 1291 |
| [L15018 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1381) | `H09139` | `/*missing*/ b` | — | 1381 |
| [L15019 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1382) | `H09139` | `/*missing*/ b` | — | 1388 |
| [L15020 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1422) | `H09140` | `/*missing*/ t` | — | 1422 |
| [L15021 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1423) | `H09140` | `/*missing*/ t` | — | 1423 |
| [L15022 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1431) | `H09140` | `/*missing*/ r` | — | 1431 |
| [L15023 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1438) | `H09140` | `/*missing*/ r` | — | 1438 |
| [L15024 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1478) | `H09142` | `/*missing*/ row` | — | 1478 |
| [L15025 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1479) | `H09142` | `/*missing*/ row` | — | 1479 |
| [L15026 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1480) | `H09142` | `/*missing*/ row` | — | 1480 |
| [L15027 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1481) | `H09142` | `/*missing*/ row` | — | 1482 |
| [L15028 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1491) | `H09142` | `/*missing*/ b` | — | 1491 |
| [L15029 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1492) | `H09142` | `/*missing*/ b` | — | 1492 |
| [L15030 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1493) | `H09142` | `/*missing*/ b` | — | 1493 |
| [L15031 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1574) | `H09142` | `/*missing*/ b` | — | 1574 |
| [L15032 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1575) | `H09142` | `/*missing*/ b` | — | 1580 |
| [L15033 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1613) | `H09143` | `/*missing*/ t` | — | 1613 |
| [L15034 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1614) | `H09143` | `/*missing*/ t` | — | 1614 |
| [L15035 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1622) | `H09143` | `/*missing*/ r` | — | 1625 |
| [L15036 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1632) | `H09143` | `/*missing*/ r` | — | 1635 |
| [L15037 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1685) | `H09145` | `/*missing*/ row` | — | 1685 |
| [L15038 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1697) | `H09146` | `/*missing*/ p` | — | 1697 |
| [L15039 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1709) | `H09147` | `/*missing*/ p` | — | 1709 |
| [L15040 UtilityModuleService.java](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1721) | `H09148` | `/*missing*/ p` | — | 1723 |

## Tham số truyền giữa các hàm

Chọn các lời gọi nội bộ phân giải được hoặc thao tác lưu, phát sự kiện và điều hướng. Không ghi giá trị literal của đối số.

| Trong hàm | Điểm gọi | Đối số rút gọn |
| --- | --- | --- |
| H00959 | [money](../../frontend/src/components/RoomUtilitiesPage.jsx#L66) | `value` |
| H00961 | [isUtilityRowFinal](../../frontend/src/components/RoomUtilitiesPage.jsx#L178) | `row` |
| H00961 | [formatFloorHeading](../../frontend/src/components/RoomUtilitiesPage.jsx#L259) | `row.floor` |
| H00961 | [leaseDateLabel](../../frontend/src/components/RoomUtilitiesPage.jsx#L281) | `row.periodStart` |
| H00961 | [leaseDateLabel](../../frontend/src/components/RoomUtilitiesPage.jsx#L281) | `row.periodEnd` |
| H00961 | [leaseDateLabel](../../frontend/src/components/RoomUtilitiesPage.jsx#L293) | `carried` |
| H00961 | [leaseDateLabel](../../frontend/src/components/RoomUtilitiesPage.jsx#L295) | `row.sheetMeterReadOn` |
| H00961 | [leaseDateLabel](../../frontend/src/components/RoomUtilitiesPage.jsx#L296) | `row.previousReadOn` |
| H00961 | [formatMeterUsage](../../frontend/src/components/RoomUtilitiesPage.jsx#L338) | `validation.electricityUsage` |
| H00961 | [renderInput](../../frontend/src/components/RoomUtilitiesPage.jsx#L343) | `…, …, { suffix: …, placeholder: … }` |
| H00961 | [renderInput](../../frontend/src/components/RoomUtilitiesPage.jsx#L344) | `…, …, { suffix: …, placeholder: … }` |
| H00961 | [renderInput](../../frontend/src/components/RoomUtilitiesPage.jsx#L346) | `…, …, { suffix: …, mode: …, placeholder: … }` |
| H00961 | [formatMeterUsage](../../frontend/src/components/RoomUtilitiesPage.jsx#L359) | `validation.waterUsage` |
| H00961 | [handleChange](../../frontend/src/components/RoomUtilitiesPage.jsx#L373) | `…, event.target.value` |
| H00961 | [renderInput](../../frontend/src/components/RoomUtilitiesPage.jsx#L384) | `…, …, { suffix: …, placeholder: … }` |
| H00961 | [renderInput](../../frontend/src/components/RoomUtilitiesPage.jsx#L385) | `…, …, { suffix: …, placeholder: … }` |
| H00961 | [renderInput](../../frontend/src/components/RoomUtilitiesPage.jsx#L390) | `…, …, { placeholder: String(draft.suggestedOccupants), hint: …, mode: …, }` |
| H00961 | [renderInput](../../frontend/src/components/RoomUtilitiesPage.jsx#L396) | `…, draft.waterMode === … ? … : draft.waterMode === … ? … : …, { suffix: { METER: …, PER_PERSON: …, FIXED: … }[draft.waterMode], mode: …, placeholder:` |
| H00961 | [renderInput](../../frontend/src/components/RoomUtilitiesPage.jsx#L413) | `…, …, { type: …, min: row.periodStart, max: row.latestReadOn, hint: row.saved && !edited ? … : undefined, }` |
| H00961 | [leaseDateLabel](../../frontend/src/components/RoomUtilitiesPage.jsx#L418) | `row.saved.readOn` |
| H00961 | [amountText](../../frontend/src/components/RoomUtilitiesPage.jsx#L425) | `electricityAmount` |
| H00961 | [amountText](../../frontend/src/components/RoomUtilitiesPage.jsx#L429) | `waterAmount` |
| H00961 | [amountText](../../frontend/src/components/RoomUtilitiesPage.jsx#L442) | `totalAmount` |
| H00966 | [useToast](../../frontend/src/components/RoomUtilitiesPage.jsx#L465) | — |
| H00966 | [utilityCurrentMonth](../../frontend/src/components/RoomUtilitiesPage.jsx#L467) | — |
| H00966 | [useRealtime](../../frontend/src/components/RoomUtilitiesPage.jsx#L481) | `()=>{ if(Object.keys(edits).length){setNotice(…);return;} setRetried(value=>value+1); }, {types:[…]}` |
| H00966 | [partitionUtilitySaveBatch](../../frontend/src/components/RoomUtilitiesPage.jsx#L541) | `ledgerRows, edits` |
| H00966 | [summarizeUtilityStats](../../frontend/src/components/RoomUtilitiesPage.jsx#L544) | `ledgerRows, edits` |
| H00966 | [formatFloorHeading](../../frontend/src/components/RoomUtilitiesPage.jsx#L570) | `row.floor` |
| H00966 | [formatFloorHeading](../../frontend/src/components/RoomUtilitiesPage.jsx#L581) | `row.floor` |
| H00966 | [formatFloorHeading](../../frontend/src/components/RoomUtilitiesPage.jsx#L594) | `row.floor` |
| H00966 | [isUtilityRowFinal](../../frontend/src/components/RoomUtilitiesPage.jsx#L596) | `row` |
| H00966 | [next.delete](../../frontend/src/components/RoomUtilitiesPage.jsx#L628) | `key` |
| H00966 | [guardNavigation](../../frontend/src/components/RoomUtilitiesPage.jsx#L719) | `…, () => navigate(href)` |
| H00966 | [navigate](../../frontend/src/components/RoomUtilitiesPage.jsx#L719) | `href` |
| H00966 | [utilityRowKey](../../frontend/src/components/RoomUtilitiesPage.jsx#L769) | `row` |
| H00966 | [utilityRowKey](../../frontend/src/components/RoomUtilitiesPage.jsx#L915) | `row` |
| H00966 | [findCarriedHandover](../../frontend/src/components/RoomUtilitiesPage.jsx#L916) | `row, ledgerRows, edits` |
| H00966 | [buildUtilityDraft](../../frontend/src/components/RoomUtilitiesPage.jsx#L917) | `row, edits[key], linkedDraft` |
| H00966 | [hasRealUtilityEdit](../../frontend/src/components/RoomUtilitiesPage.jsx#L918) | `row, edits[key], linkedDraft` |
| H00966 | [validateUtilityRow](../../frontend/src/components/RoomUtilitiesPage.jsx#L919) | `row, draft` |
| H00966 | [formatUtilityMonth](../../frontend/src/components/RoomUtilitiesPage.jsx#L957) | `month` |
| H00966 | [handlePropertyChange](../../frontend/src/components/RoomUtilitiesPage.jsx#L1010) | `event.target.value` |
| H00966 | [handleMonthChange](../../frontend/src/components/RoomUtilitiesPage.jsx#L1029) | `event.target.value` |
| H00966 | [updateFilterParam](../../frontend/src/components/RoomUtilitiesPage.jsx#L1038) | `{ floor: event.target.value, roomId: … }` |
| H00966 | [updateFilterParam](../../frontend/src/components/RoomUtilitiesPage.jsx#L1054) | `{ roomId: event.target.value }` |
| H00966 | [updateFilterParam](../../frontend/src/components/RoomUtilitiesPage.jsx#L1100) | `{ pending: event.target.checked ? … : … }` |
| H00966 | [formatUtilityMonth](../../frontend/src/components/RoomUtilitiesPage.jsx#L1205) | `month` |
| H00966 | [formatUtilityMonth](../../frontend/src/components/RoomUtilitiesPage.jsx#L1224) | `month` |
| H00977 | [guardNavigation](../../frontend/src/components/RoomUtilitiesPage.jsx#L681) | `…, () => { setSearchQuery(…); setParams(new URLSearchParams({ propertyId: String(nextPropertyId), utilities: …, month })); }` |
| H00978 | [guardNavigation](../../frontend/src/components/RoomUtilitiesPage.jsx#L696) | `…, () => { const next = new URLSearchParams({ propertyId: String(propertyId), utilities: …, month: nextMonth }); if (floor) next.set(…, floor); if (r` |
| H00979 | [guardNavigation](../../frontend/src/components/RoomUtilitiesPage.jsx#L707) | `…, () => { navigate(…); }` |
| H00979 | [navigate](../../frontend/src/components/RoomUtilitiesPage.jsx#L708) | `…` |
| H00983 | [updateFilterParam](../../frontend/src/components/RoomUtilitiesPage.jsx#L757) | `{ floor: …, roomId: …, pending: …, q: … }` |
| H00986 | [utilityRowKey](../../frontend/src/components/RoomUtilitiesPage.jsx#L812) | `r` |
| H00986 | [clearLocalFilters](../../frontend/src/components/RoomUtilitiesPage.jsx#L814) | — |
| H00986 | [utilityRowKey](../../frontend/src/components/RoomUtilitiesPage.jsx#L817) | `r` |
| H00988 | [focusFirstInvalidCard](../../frontend/src/components/RoomUtilitiesPage.jsx#L856) | — |
| H00988 | [showFailure](../../frontend/src/components/RoomUtilitiesPage.jsx#L857) | `…` |
| H00988 | [roomUtilitiesApi.save](../../frontend/src/components/RoomUtilitiesPage.jsx#L873) | `{ propertyId, month, entries: batch.validItems.map(({ row, draft }) => utilityPayload(row, draft)), }, controller.signal` |
| H00988 | [utilityPayload](../../frontend/src/components/RoomUtilitiesPage.jsx#L877) | `row, draft` |
| H00988 | [formatUtilityMonth](../../frontend/src/components/RoomUtilitiesPage.jsx#L897) | `month` |
| H00988 | [showFailure](../../frontend/src/components/RoomUtilitiesPage.jsx#L902) | `failure.message &#124;&#124; …` |
| H01856 | [parsePastedReadings](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L98) | `text` |
| H01856 | [meterRowKey](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L106) | `r` |
| H01856 | [meterRowKey](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L146) | `row` |
| H01856 | [evaluateMeterRow](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L147) | `row, edits[key]` |
| H01856 | [formatFloorHeading](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L184) | `row.floor` |
| H01856 | [leaseDateLabel](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L204) | `row.previousReadOn` |
| H01856 | [formatMeterValue](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L207) | `row.previousReading` |
| H01856 | [formatMeterValue](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L241) | `row.vacancyConsumption` |
| H01856 | [formatMeterValue](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L241) | `row.previousTenantFinalReading` |
| H01856 | [formatMeterValue](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L241) | `row.previousReading` |
| H01856 | [formatMeterValue](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L243) | `row.vacancyConsumption` |
| H01856 | [formatMeterValue](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L253) | `row.currentReading` |
| H01856 | [handlePaste](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L281) | `e, rowIndex` |
| H01856 | [formatNum](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L298) | `row.unitPrice` |
| H01856 | [formatNum](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L303) | `ev.amount` |
| H01856 | [meterRowKey](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L325) | `row` |
| H01856 | [evaluateMeterRow](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L326) | `row, edits[key]` |
| H01856 | [formatFloorHeading](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L347) | `row.floor` |
| H01856 | [leaseDateLabel](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L361) | `row.periodStart` |
| H01856 | [formatMeterValue](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L376) | `row.previousReading` |
| H01856 | [formatMeterValue](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L381) | `row.currentReading` |
| H01856 | [money](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L396) | `row.unitPrice` |
| H01856 | [money](../../frontend/src/components/utilities/ElectricityReadingTable.jsx#L403) | `ev.amount` |
| H01859 | [formatFloorHeading](../../frontend/src/components/utilities/UtilityFilters.jsx#L66) | `f` |
| H01860 | [utilitiesApi.electricityHistory](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L50) | `propertyId, roomId, controller.signal` |
| H01860 | [utilitiesApi.waterHistory](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L51) | `propertyId, roomId, controller.signal` |
| H01860 | [leaseDateLabel](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L123) | `item.readOn` |
| H01860 | [formatMeterValue](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L129) | `item.startReading` |
| H01860 | [formatMeterValue](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L129) | `item.endReading` |
| H01860 | [formatMeterValue](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L130) | `item.consumption` |
| H01860 | [money](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L130) | `item.unitPrice` |
| H01860 | [formatMeterValue](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L134) | `item.startReading` |
| H01860 | [formatMeterValue](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L134) | `item.endReading` |
| H01860 | [formatMeterValue](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L135) | `item.consumption` |
| H01860 | [money](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L135) | `item.unitPrice` |
| H01860 | [money](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L140) | `item.unitPrice` |
| H01860 | [money](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L145) | `item.unitPrice` |
| H01860 | [money](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L149) | `item.amount` |
| H01860 | [leaseDateLabel](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L168) | `log.effectiveDate` |
| H01860 | [formatMeterValue](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L172) | `log.oldMeterFinalReading` |
| H01860 | [formatMeterValue](../../frontend/src/components/utilities/UtilityHistoryDrawer.jsx#L174) | `log.newMeterStartReading` |
| H01863 | [formatMeterValue](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L104) | `row.previousReading` |
| H01863 | [formatMeterValue](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L104) | `row.currentReading` |
| H01863 | [formatMeterValue](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L105) | `row.consumption` |
| H01863 | [money](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L108) | `row.unitPrice` |
| H01863 | [money](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L110) | `row.unitPrice` |
| H01863 | [money](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L112) | `BigInt(row.amount)` |
| H01864 | [utilitiesApi.notifyReadings](../../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx#L53) | `{ propertyId, month, utilityType, tenancyKeys: finalizedRows.map(r => r.tenancyKey).filter(Boolean), }` |
| H01865 | [monthDateRangeLabel](../../frontend/src/components/utilities/UtilityPeriodBanner.jsx#L30) | `month` |
| H01866 | [formatFloorHeading](../../frontend/src/components/utilities/UtilityPeriodFilters.jsx#L91) | `f` |
| H01867 | [money](../../frontend/src/components/utilities/UtilitySaveFooter.jsx#L46) | `estimatedAmount` |
| H01868 | [money](../../frontend/src/components/utilities/UtilityStatistics.jsx#L84) | `stats.estimatedAmount` |
| H01868 | [money](../../frontend/src/components/utilities/UtilityStatistics.jsx#L88) | `stats.finalizedAmount` |
| H01870 | [money](../../frontend/src/components/utilities/UtilityTableFooter.jsx#L43) | `selectedSubtotal` |
| H01872 | [meterRowKey](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L67) | `row` |
| H01872 | [formatFloorHeading](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L91) | `row.floor` |
| H01872 | [leaseDateLabel](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L95) | `row.periodStart` |
| H01872 | [leaseDateLabel](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L95) | `row.periodEnd` |
| H01872 | [money](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L101) | `row.unitPrice` |
| H01872 | [money](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L116) | `row.amount` |
| H01872 | [meterRowKey](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L133) | `row` |
| H01872 | [formatFloorHeading](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L148) | `row.floor` |
| H01872 | [leaseDateLabel](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L156) | `row.periodStart` |
| H01872 | [money](../../frontend/src/components/utilities/WaterFixedFeeTable.jsx#L160) | `row.amount` |
| H01874 | [parsePastedReadings](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L98) | `text` |
| H01874 | [meterRowKey](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L106) | `r` |
| H01874 | [meterRowKey](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L145) | `row` |
| H01874 | [evaluateMeterRow](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L146) | `row, edits[key]` |
| H01874 | [formatFloorHeading](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L184) | `row.floor` |
| H01874 | [leaseDateLabel](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L204) | `row.previousReadOn` |
| H01874 | [formatMeterValue](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L207) | `row.previousReading` |
| H01874 | [formatMeterValue](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L241) | `row.vacancyConsumption` |
| H01874 | [formatMeterValue](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L241) | `row.previousTenantFinalReading` |
| H01874 | [formatMeterValue](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L241) | `row.previousReading` |
| H01874 | [formatMeterValue](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L243) | `row.vacancyConsumption` |
| H01874 | [formatMeterValue](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L253) | `row.currentReading` |
| H01874 | [handlePaste](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L278) | `e, rowIndex` |
| H01874 | [formatNum](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L302) | `row.unitPrice` |
| H01874 | [formatNum](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L307) | `ev.amount` |
| H01874 | [meterRowKey](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L325) | `row` |
| H01874 | [evaluateMeterRow](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L326) | `row, edits[key]` |
| H01874 | [formatFloorHeading](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L347) | `row.floor` |
| H01874 | [leaseDateLabel](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L361) | `row.periodStart` |
| H01874 | [formatMeterValue](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L376) | `row.previousReading` |
| H01874 | [formatMeterValue](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L381) | `row.currentReading` |
| H01874 | [money](../../frontend/src/components/utilities/WaterMeterReadingTable.jsx#L400) | `ev.amount` |
| H01877 | [meterRowKey](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L67) | `row` |
| H01877 | [formatFloorHeading](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L88) | `row.floor` |
| H01877 | [leaseDateLabel](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L92) | `row.periodStart` |
| H01877 | [leaseDateLabel](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L92) | `row.periodEnd` |
| H01877 | [money](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L114) | `row.unitPrice` |
| H01877 | [money](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L124) | `row.amount` |
| H01877 | [meterRowKey](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L141) | `row` |
| H01877 | [formatFloorHeading](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L157) | `row.floor` |
| H01877 | [leaseDateLabel](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L165) | `row.periodStart` |
| H01877 | [money](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L168) | `row.unitPrice` |
| H01877 | [money](../../frontend/src/components/utilities/WaterPerPersonTable.jsx#L169) | `row.amount` |
| H02098 | [useAuth](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L62) | — |
| H02098 | [useToast](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L64) | — |
| H02098 | [getHostWorkspaceMemory](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L134) | `user?.userId` |
| H02098 | [updateHostWorkspaceMemory](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L147) | `user?.userId, { selectedPropertyId: String(activePropertyId) }` |
| H02098 | [computeMeterStats](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L181) | `rows, edits, true` |
| H02098 | [meterRowKey](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L214) | `row` |
| H02098 | [evaluateMeterRow](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L215) | `row, edits[key]` |
| H02098 | [formatFloorHeading](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L227) | `row.floor` |
| H02098 | [next.delete](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L318) | `key` |
| H02098 | [next.delete](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L359) | `key` |
| H02098 | [next.delete](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L375) | `k` |
| H02098 | [meterRowKey](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L388) | `row` |
| H02098 | [evaluateMeterRow](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L390) | `row, edits[key]` |
| H02098 | [meterRowKey](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L408) | `row` |
| H02098 | [evaluateMeterRow](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L409) | `row, edits[key]` |
| H02098 | [navigate](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L545) | `0` |
| H02098 | [navigate](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L552) | `0` |
| H02098 | [collectEntries](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L564) | `true, true` |
| H02098 | [collectEntries](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L565) | `false, true` |
| H02098 | [nextMonthOf](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L604) | `month` |
| H02098 | [executeSave](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L705) | `false` |
| H02098 | [handleMonthChange](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L783) | `target` |
| H02106 | [guardUnsaved](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L276) | `…, () => { const next = new URLSearchParams(params); next.set(…, String(nextId)); next.delete(…); setFloor(…); setSearch(…); setParams(next); }` |
| H02106 | [next.delete](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L279) | `…` |
| H02107 | [guardUnsaved](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L295) | `…, () => { const next = new URLSearchParams(params); if (activePropertyId) next.set(…, String(activePropertyId)); next.set(…, nextMonth); next.delete` |
| H02107 | [next.delete](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L299) | `…` |
| H02114 | [collectEntries](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L444) | `finalize, true` |
| H02114 | [utilitiesApi.saveElectricity](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L454) | `{ propertyId: activePropertyId, month, finalizePeriod: finalize, entries }, controller.signal` |
| H02114 | [next.delete](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L464) | `k` |
| H02115 | [collectEntries](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L490) | `true, true` |
| H02116 | [executeSave](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L502) | `true` |
| H02117 | [utilitiesApi.recordElectricityBaseline](../../frontend/src/pages/host/ElectricityManagementPage.jsx#L517) | `{ propertyId: activePropertyId, ...payload, }` |
| H02118 | [useAuth](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L44) | — |
| H02118 | [useToast](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L46) | — |
| H02118 | [getHostWorkspaceMemory](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L94) | `user?.userId` |
| H02118 | [updateHostWorkspaceMemory](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L107) | `user?.userId, { selectedPropertyId: String(activePropertyId) }` |
| H02118 | [navigate](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L218) | `0` |
| H02118 | [navigate](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L225) | `0` |
| H02118 | [utilitiesPath](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L238) | `…, { propertyId: activePropertyId, month: returnMonth &#124;&#124; undefined }` |
| H02118 | [utilitiesPath](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L360) | `…, { propertyId: activePropertyId, month: returnMonth &#124;&#124; undefined }` |
| H02118 | [money](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L402) | `item.electricityUnitPrice` |
| H02118 | [money](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L425) | `electricityPrice` |
| H02121 | [validate](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L174) | — |
| H02122 | [utilitiesApi.saveConfig](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L188) | `{ propertyId: activePropertyId, electricityUnitPrice: Number(electricityPrice), effectiveFromMonth, }` |
| H02122 | [money](../../frontend/src/pages/host/ElectricitySettingsPage.jsx#L195) | `electricityPrice` |
| H02284 | [useAuth](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L50) | — |
| H02284 | [useToast](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L52) | — |
| H02284 | [getHostWorkspaceMemory](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L103) | `user?.userId` |
| H02284 | [updateHostWorkspaceMemory](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L116) | `user?.userId, { selectedPropertyId: String(activePropertyId) }` |
| H02284 | [navigate](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L241) | `0` |
| H02284 | [navigate](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L248) | `0` |
| H02284 | [utilitiesPath](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L276) | `…, { propertyId: activePropertyId }` |
| H02284 | [utilitiesPath](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L280) | `…, { propertyId: activePropertyId }` |
| H02284 | [money](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L486) | `item.electricityUnitPrice` |
| H02284 | [money](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L489) | `item.waterUnitPrice` |
| H02284 | [money](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L515) | `electricityPrice` |
| H02284 | [money](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L520) | `waterPrice` |
| H02287 | [validate](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L195) | — |
| H02288 | [utilitiesApi.saveConfig](../../frontend/src/pages/host/UtilityConfigurationPage.jsx#L209) | `{ propertyId: activePropertyId, electricityUnitPrice: Number(electricityPrice), waterCalculationMethod: waterMethod, waterUnitPrice: Number(waterP` |
| H02290 | [useAuth](../../frontend/src/pages/host/WaterManagementPage.jsx#L66) | — |
| H02290 | [useToast](../../frontend/src/pages/host/WaterManagementPage.jsx#L68) | — |
| H02290 | [getHostWorkspaceMemory](../../frontend/src/pages/host/WaterManagementPage.jsx#L138) | `user?.userId` |
| H02290 | [updateHostWorkspaceMemory](../../frontend/src/pages/host/WaterManagementPage.jsx#L151) | `user?.userId, { selectedPropertyId: String(activePropertyId) }` |
| H02290 | [computeMeterStats](../../frontend/src/pages/host/WaterManagementPage.jsx#L190) | `rows, edits` |
| H02290 | [meterRowKey](../../frontend/src/pages/host/WaterManagementPage.jsx#L223) | `row` |
| H02290 | [evaluateMeterRow](../../frontend/src/pages/host/WaterManagementPage.jsx#L225) | `row, edits[key]` |
| H02290 | [formatFloorHeading](../../frontend/src/pages/host/WaterManagementPage.jsx#L238) | `row.floor` |
| H02290 | [next.delete](../../frontend/src/pages/host/WaterManagementPage.jsx#L327) | `key` |
| H02290 | [next.delete](../../frontend/src/pages/host/WaterManagementPage.jsx#L367) | `key` |
| H02290 | [next.delete](../../frontend/src/pages/host/WaterManagementPage.jsx#L383) | `k` |
| H02290 | [meterRowKey](../../frontend/src/pages/host/WaterManagementPage.jsx#L396) | `row` |
| H02290 | [evaluateMeterRow](../../frontend/src/pages/host/WaterManagementPage.jsx#L399) | `row, edits[key]` |
| H02290 | [meterRowKey](../../frontend/src/pages/host/WaterManagementPage.jsx#L420) | `row` |
| H02290 | [evaluateMeterRow](../../frontend/src/pages/host/WaterManagementPage.jsx#L422) | `row, edits[key]` |
| H02290 | [navigate](../../frontend/src/pages/host/WaterManagementPage.jsx#L560) | `0` |
| H02290 | [navigate](../../frontend/src/pages/host/WaterManagementPage.jsx#L567) | `0` |
| H02290 | [money](../../frontend/src/pages/host/WaterManagementPage.jsx#L577) | `ledger.waterUnitPrice` |
| H02290 | [collectEntries](../../frontend/src/pages/host/WaterManagementPage.jsx#L587) | `true, true` |
| H02290 | [collectEntries](../../frontend/src/pages/host/WaterManagementPage.jsx#L588) | `false, true` |
| H02290 | [executeSave](../../frontend/src/pages/host/WaterManagementPage.jsx#L603) | `false` |
| H02290 | [nextMonthOf](../../frontend/src/pages/host/WaterManagementPage.jsx#L645) | `month` |
| H02290 | [handleMonthChange](../../frontend/src/pages/host/WaterManagementPage.jsx#L814) | `target` |
| H02298 | [guardUnsaved](../../frontend/src/pages/host/WaterManagementPage.jsx#L287) | `…, () => { const next = new URLSearchParams(params); next.set(…, String(nextId)); next.delete(…); setFloor(…); setSearch(…); setParams(next); }` |
| H02298 | [next.delete](../../frontend/src/pages/host/WaterManagementPage.jsx#L290) | `…` |
| H02299 | [guardUnsaved](../../frontend/src/pages/host/WaterManagementPage.jsx#L306) | `…, () => { const next = new URLSearchParams(params); if (activePropertyId) next.set(…, String(activePropertyId)); next.set(…, nextMonth); next.delete` |
| H02299 | [next.delete](../../frontend/src/pages/host/WaterManagementPage.jsx#L310) | `…` |
| H02306 | [collectEntries](../../frontend/src/pages/host/WaterManagementPage.jsx#L459) | `finalize, true` |
| H02306 | [utilitiesApi.saveWater](../../frontend/src/pages/host/WaterManagementPage.jsx#L469) | `{ propertyId: activePropertyId, month, finalizePeriod: finalize, entries }, controller.signal` |
| H02306 | [next.delete](../../frontend/src/pages/host/WaterManagementPage.jsx#L479) | `k` |
| H02307 | [collectEntries](../../frontend/src/pages/host/WaterManagementPage.jsx#L505) | `true, true` |
| H02308 | [executeSave](../../frontend/src/pages/host/WaterManagementPage.jsx#L517) | `true` |
| H02309 | [utilitiesApi.recordWaterBaseline](../../frontend/src/pages/host/WaterManagementPage.jsx#L532) | `{ propertyId: activePropertyId, ...payload, }` |
| H02310 | [useAuth](../../frontend/src/pages/host/WaterSettingsPage.jsx#L45) | — |
| H02310 | [useToast](../../frontend/src/pages/host/WaterSettingsPage.jsx#L47) | — |
| H02310 | [getHostWorkspaceMemory](../../frontend/src/pages/host/WaterSettingsPage.jsx#L99) | `user?.userId` |
| H02310 | [updateHostWorkspaceMemory](../../frontend/src/pages/host/WaterSettingsPage.jsx#L112) | `user?.userId, { selectedPropertyId: String(activePropertyId) }` |
| H02310 | [navigate](../../frontend/src/pages/host/WaterSettingsPage.jsx#L237) | `0` |
| H02310 | [navigate](../../frontend/src/pages/host/WaterSettingsPage.jsx#L244) | `0` |
| H02310 | [utilitiesPath](../../frontend/src/pages/host/WaterSettingsPage.jsx#L257) | `…, { propertyId: activePropertyId, month: returnMonth &#124;&#124; undefined }` |
| H02310 | [utilitiesPath](../../frontend/src/pages/host/WaterSettingsPage.jsx#L380) | `…, { propertyId: activePropertyId, month: returnMonth &#124;&#124; undefined }` |
| H02310 | [money](../../frontend/src/pages/host/WaterSettingsPage.jsx#L428) | `item.waterUnitPrice` |
| H02310 | [money](../../frontend/src/pages/host/WaterSettingsPage.jsx#L462) | `waterPrice` |
| H02313 | [validate](../../frontend/src/pages/host/WaterSettingsPage.jsx#L186) | — |
| H02314 | [utilitiesApi.saveConfig](../../frontend/src/pages/host/WaterSettingsPage.jsx#L205) | `{ propertyId: activePropertyId, waterCalculationMethod: waterMethod, waterUnitPrice: Number(waterPrice), waterMinimumCubicMeters: minVal, effectiv` |
| H03340 | [request](../../frontend/src/services/room-utilities.js#L58) | `…, { basePath, signal }` |
| H03341 | [request](../../frontend/src/services/room-utilities.js#L64) | `…, { basePath, method: …, body, signal }` |
| H03348 | [whole](../../frontend/src/services/room-utilities.js#L131) | `integer` |
| H03348 | [whole](../../frontend/src/services/room-utilities.js#L131) | `fraction.padEnd(3, …)` |
| H03350 | [delta](../../frontend/src/services/room-utilities.js#L172) | `…, …` |
| H03350 | [delta](../../frontend/src/services/room-utilities.js#L173) | `…, …` |
| H03351 | [meterUnits](../../frontend/src/services/room-utilities.js#L169) | `draft[endKey]` |
| H03351 | [meterUnits](../../frontend/src/services/room-utilities.js#L169) | `draft[startKey]` |
| H03352 | [meters](../../frontend/src/services/room-utilities.js#L206) | `…, …` |
| H03352 | [meters](../../frontend/src/services/room-utilities.js#L208) | `…, …` |
| H03352 | [whole](../../frontend/src/services/room-utilities.js#L212) | `count` |
| H03352 | [charge](../../frontend/src/services/room-utilities.js#L222) | `electricity, …` |
| H03352 | [charge](../../frontend/src/services/room-utilities.js#L222) | `water, …` |
| H03353 | [meterUnits](../../frontend/src/services/room-utilities.js#L198) | `draft[end]` |
| H03353 | [meterUnits](../../frontend/src/services/room-utilities.js#L198) | `draft[start]` |
| H03354 | [whole](../../frontend/src/services/room-utilities.js#L221) | `draft[key]` |
| H03355 | [textValue](../../frontend/src/services/room-utilities.js#L236) | `values?.electricityStart ?? preceding?.electricityEnd ?? row.suggestedElectricityStart` |
| H03355 | [textValue](../../frontend/src/services/room-utilities.js#L237) | `values?.electricityEnd` |
| H03355 | [textValue](../../frontend/src/services/room-utilities.js#L238) | `values?.electricityRate ?? row.defaultElectricityRate` |
| H03355 | [textValue](../../frontend/src/services/room-utilities.js#L240) | `values?.waterStart ?? preceding?.waterEnd ?? row.suggestedWaterStart` |
| H03355 | [textValue](../../frontend/src/services/room-utilities.js#L241) | `values?.waterEnd` |
| H03355 | [textValue](../../frontend/src/services/room-utilities.js#L242) | `values?.waterRate ?? row.defaultWaterRate` |
| H03355 | [textValue](../../frontend/src/services/room-utilities.js#L243) | `values?.occupantCount` |
| H03355 | [utilityOccupantCount](../../frontend/src/services/room-utilities.js#L245) | `row, readOn` |
| H03356 | [buildUtilityDraft](../../frontend/src/services/room-utilities.js#L270) | `row, null, preceding` |
| H03356 | [buildUtilityDraft](../../frontend/src/services/room-utilities.js#L271) | `row, changes, preceding` |
| H03357 | [assessUtilityDraft](../../frontend/src/services/room-utilities.js#L283) | `draft` |
| H03357 | [calculateUtilityUsage](../../frontend/src/services/room-utilities.js#L290) | `draft` |
| H03358 | [previousDay](../../frontend/src/services/room-utilities.js#L317) | `row.periodStart` |
| H03358 | [hasRealUtilityEdit](../../frontend/src/services/room-utilities.js#L318) | `candidate, edits[utilityRowKey(candidate)]` |
| H03358 | [utilityRowKey](../../frontend/src/services/room-utilities.js#L318) | `candidate` |
| H03358 | [buildUtilityDraft](../../frontend/src/services/room-utilities.js#L321) | `prior, edits[utilityRowKey(prior)]` |
| H03358 | [utilityRowKey](../../frontend/src/services/room-utilities.js#L321) | `prior` |
| H03359 | [utilityRowKey](../../frontend/src/services/room-utilities.js#L341) | `row` |
| H03359 | [hasRealUtilityEdit](../../frontend/src/services/room-utilities.js#L342) | `row, edits[key]` |
| H03359 | [buildUtilityDraft](../../frontend/src/services/room-utilities.js#L344) | `row, edits[key]` |
| H03359 | [validateUtilityRow](../../frontend/src/services/room-utilities.js#L345) | `row, draft` |
| H03359 | [utilityRowKey](../../frontend/src/services/room-utilities.js#L350) | `row` |
| H03359 | [findCarriedHandover](../../frontend/src/services/room-utilities.js#L351) | `row, allRows, edits` |
| H03359 | [hasRealUtilityEdit](../../frontend/src/services/room-utilities.js#L352) | `row, edits[key], linkedDraft` |
| H03359 | [buildUtilityDraft](../../frontend/src/services/room-utilities.js#L354) | `row, edits[key], linkedDraft` |
| H03359 | [validateUtilityRow](../../frontend/src/services/room-utilities.js#L355) | `row, draft` |
| H03359 | [utilityRowKey](../../frontend/src/services/room-utilities.js#L356) | `priorRow` |
| H03360 | [partitionUtilitySaveBatch](../../frontend/src/services/room-utilities.js#L384) | `allRows, edits` |
| H03360 | [isUtilityRowFinal](../../frontend/src/services/room-utilities.js#L390) | `row` |
| H03529 | [request](../../frontend/src/services/utilities-v2.js#L128) | `…, { basePath, signal }` |
| H03530 | [request](../../frontend/src/services/utilities-v2.js#L135) | `…, { basePath, method: …, body, signal }` |
| H03531 | [request](../../frontend/src/services/utilities-v2.js#L143) | `…, { basePath, signal }` |
| H03532 | [request](../../frontend/src/services/utilities-v2.js#L149) | `…, { basePath, method: …, body, signal }` |
| H03533 | [request](../../frontend/src/services/utilities-v2.js#L155) | `…, { basePath, method: …, body, signal }` |
| H03534 | [request](../../frontend/src/services/utilities-v2.js#L166) | `…, { basePath, signal }` |
| H03535 | [request](../../frontend/src/services/utilities-v2.js#L175) | `…, { basePath, signal }` |
| H03536 | [request](../../frontend/src/services/utilities-v2.js#L181) | `…, { basePath, method: …, body, signal }` |
| H03537 | [request](../../frontend/src/services/utilities-v2.js#L187) | `…, { basePath, method: …, body, signal }` |
| H03538 | [request](../../frontend/src/services/utilities-v2.js#L198) | `…, { basePath, signal }` |
| H03539 | [request](../../frontend/src/services/utilities-v2.js#L206) | `…, { basePath, method: …, body, signal }` |
| H03542 | [toMilliUnits](../../frontend/src/services/utilities-v2.js#L241) | `value` |
| H03542 | [formatMeterUsage](../../frontend/src/services/utilities-v2.js#L242) | `milli` |
| H03543 | [toMilliUnits](../../frontend/src/services/utilities-v2.js#L259) | `minCubicMeters` |
| H03543 | [toMilliUnits](../../frontend/src/services/utilities-v2.js#L262) | `row.consumption` |
| H03543 | [toMilliUnits](../../frontend/src/services/utilities-v2.js#L303) | `row.previousReading` |
| H03543 | [toMilliUnits](../../frontend/src/services/utilities-v2.js#L304) | `raw` |
| H03545 | [meterRowKey](../../frontend/src/services/utilities-v2.js#L416) | `row` |
| H03545 | [evaluateMeterRow](../../frontend/src/services/utilities-v2.js#L417) | `row, edits?.[key]` |
| H04193 | [utilityCurrentMonth](../../mobile/src/app/host/utilities.tsx#L92) | — |
| H04193 | [useAuth](../../mobile/src/app/host/utilities.tsx#L94) | — |
| H04193 | [useHost](../../mobile/src/app/host/utilities.tsx#L95) | — |
| H04193 | [useManagedProperty](../../mobile/src/app/host/utilities.tsx#L96) | `params.propertyId` |
| H04193 | [useRealtimeResource](../../mobile/src/app/host/utilities.tsx#L154) | `[…], ()=>{ if(Object.keys(edits).length){setNotice(…);return;} setReloadTick(value=>value+1); }, host.allowed&&Boolean(propertyId)` |
| H04193 | [loadLedger](../../mobile/src/app/host/utilities.tsx#L244) | — |
| H04193 | [summarizeUtilityStats](../../mobile/src/app/host/utilities.tsx#L255) | `allRows, edits` |
| H04193 | [partitionUtilitySaveBatch](../../mobile/src/app/host/utilities.tsx#L258) | `allRows, edits` |
| H04193 | [extractUtilityFloors](../../mobile/src/app/host/utilities.tsx#L261) | `allRows` |
| H04193 | [filterUtilityRows](../../mobile/src/app/host/utilities.tsx#L266) | `allRows, edits, { search, status: filters.status, floor: filters.floor, roomId: filters.roomId, }` |
| H04193 | [utilityRowKey](../../mobile/src/app/host/utilities.tsx#L528) | `r` |
| H04193 | [buildUtilityDraft](../../mobile/src/app/host/utilities.tsx#L531) | `datePickerRow, edits[datePickerRowKey!]` |
| H04193 | [handleSwitchMonth](../../mobile/src/app/host/utilities.tsx#L561) | `shiftUtilityMonth(month, -1)` |
| H04193 | [shiftUtilityMonth](../../mobile/src/app/host/utilities.tsx#L561) | `month, -1` |
| H04193 | [formatUtilityMonth](../../mobile/src/app/host/utilities.tsx#L569) | `month` |
| H04193 | [formatUtilityMonth](../../mobile/src/app/host/utilities.tsx#L574) | `month` |
| H04193 | [handleSwitchMonth](../../mobile/src/app/host/utilities.tsx#L581) | `shiftUtilityMonth(month, 1)` |
| H04193 | [shiftUtilityMonth](../../mobile/src/app/host/utilities.tsx#L581) | `month, 1` |
| H04193 | [toggleStatusStat](../../mobile/src/app/host/utilities.tsx#L628) | `key` |
| H04193 | [formatUtilityMonth](../../mobile/src/app/host/utilities.tsx#L730) | `month` |
| H04193 | [utilityRowKey](../../mobile/src/app/host/utilities.tsx#L783) | `item` |
| H04193 | [guardUnsaved](../../mobile/src/app/host/utilities.tsx#L794) | `() => { setRefreshing(true); setReloadTick(prev => prev + 1); }` |
| H04193 | [utilityRowKey](../../mobile/src/app/host/utilities.tsx#L828) | `item` |
| H04193 | [findCarriedHandover](../../mobile/src/app/host/utilities.tsx#L829) | `item, allRows, edits` |
| H04193 | [buildUtilityDraft](../../mobile/src/app/host/utilities.tsx#L830) | `item, edits[key], linkedDraft` |
| H04193 | [validateUtilityRow](../../mobile/src/app/host/utilities.tsx#L831) | `item, draft` |
| H04193 | [hasRealUtilityEdit](../../mobile/src/app/host/utilities.tsx#L832) | `item, edits[key], linkedDraft` |
| H04193 | [findNextPendingUtilityRow](../../mobile/src/app/host/utilities.tsx#L835) | `filteredRows, key, edits` |
| H04193 | [handleChangeField](../../mobile/src/app/host/utilities.tsx#L853) | `key, patch` |
| H04193 | [handleSaveLocalDraft](../../mobile/src/app/host/utilities.tsx#L856) | `item.roomNumber` |
| H04193 | [handleRequestFinalizeSingle](../../mobile/src/app/host/utilities.tsx#L858) | `item` |
| H04193 | [next.delete](../../mobile/src/app/host/utilities.tsx#L868) | `key` |
| H04193 | [handleGoNextRoom](../../mobile/src/app/host/utilities.tsx#L872) | `key` |
| H04193 | [handleChangeField](../../mobile/src/app/host/utilities.tsx#L933) | `datePickerRowKey, { readOn: isoDate }` |
| H04193 | [handleConfirmFinalize](../../mobile/src/app/host/utilities.tsx#L946) | — |
| H04193 | [clearUtilityDrafts](../../mobile/src/app/host/utilities.tsx#L964) | `userId, propertyId, month` |
| H04194 | [tokenStore.get](../../mobile/src/app/host/utilities.tsx#L190) | — |
| H04194 | [fetchUtilityLedger](../../mobile/src/app/host/utilities.tsx#L192) | `propertyId!, month, token, controller.signal` |
| H04194 | [readUtilityDrafts](../../mobile/src/app/host/utilities.tsx#L202) | `userId, propertyId!, month` |
| H04194 | [parseUtilityDrafts](../../mobile/src/app/host/utilities.tsx#L206) | `raw` |
| H04194 | [utilityRowKey](../../mobile/src/app/host/utilities.tsx#L208) | `r` |
| H04194 | [rowMap.get](../../mobile/src/app/host/utilities.tsx#L210) | `key` |
| H04194 | [hasRealUtilityEdit](../../mobile/src/app/host/utilities.tsx#L211) | `targetRow, patch` |
| H04194 | [clearUtilityDrafts](../../mobile/src/app/host/utilities.tsx#L216) | `userId, propertyId!, month` |
| H04194 | [utilityRowKey](../../mobile/src/app/host/utilities.tsx#L225) | `target` |
| H04201 | [guardUnsaved](../../mobile/src/app/host/utilities.tsx#L304) | `() => { if (router.canGoBack()) router.back(); else router.replace(…); }` |
| H04202 | [guardUnsaved](../../mobile/src/app/host/utilities.tsx#L319) | `() => { setFilters({ status: …, floor: …, roomId: null }); setSearch(…); setNotice(null); select(nextPropertyId); }` |
| H04203 | [guardUnsaved](../../mobile/src/app/host/utilities.tsx#L336) | `() => { setNotice(null); setMonth(nextMonth); }` |
| H04205 | [writeUtilityDrafts](../../mobile/src/app/host/utilities.tsx#L368) | `userId, propertyId, month, serializeUtilityDrafts(edits)` |
| H04205 | [serializeUtilityDrafts](../../mobile/src/app/host/utilities.tsx#L368) | `edits` |
| H04206 | [utilityRowKey](../../mobile/src/app/host/utilities.tsx#L387) | `row` |
| H04206 | [findCarriedHandover](../../mobile/src/app/host/utilities.tsx#L388) | `row, allRows, edits` |
| H04206 | [buildUtilityDraft](../../mobile/src/app/host/utilities.tsx#L389) | `row, edits[key], linkedDraft` |
| H04206 | [validateUtilityRow](../../mobile/src/app/host/utilities.tsx#L390) | `row, draft` |
| H04206 | [utilityRowKey](../../mobile/src/app/host/utilities.tsx#L406) | `priorRow` |
| H04206 | [buildUtilityDraft](../../mobile/src/app/host/utilities.tsx#L407) | `priorRow, edits[priorKey]` |
| H04206 | [validateUtilityRow](../../mobile/src/app/host/utilities.tsx#L408) | `priorRow, priorDraft` |
| H04207 | [tokenStore.get](../../mobile/src/app/host/utilities.tsx#L445) | — |
| H04207 | [utilityEntryPayload](../../mobile/src/app/host/utilities.tsx#L451) | `item.row, item.draft` |
| H04207 | [saveUtilityReadings](../../mobile/src/app/host/utilities.tsx#L454) | `payload, token, controller.signal` |
| H04207 | [writeUtilityDrafts](../../mobile/src/app/host/utilities.tsx#L463) | `userId, propertyId, month, serializeUtilityDrafts(next)` |
| H04207 | [serializeUtilityDrafts](../../mobile/src/app/host/utilities.tsx#L463) | `next` |
| H04207 | [clearUtilityDrafts](../../mobile/src/app/host/utilities.tsx#L465) | `userId, propertyId, month` |
| H04207 | [next.delete](../../mobile/src/app/host/utilities.tsx#L472) | `k` |
| H04208 | [findNextPendingUtilityRow](../../mobile/src/app/host/utilities.tsx#L507) | `filteredRows, currentKey, edits` |
| H04208 | [utilityRowKey](../../mobile/src/app/host/utilities.tsx#L513) | `nextRow` |
| H04208 | [utilityRowKey](../../mobile/src/app/host/utilities.tsx#L516) | `r` |
| H04810 | [utilityCurrentMonth](../../mobile/src/components/host/utilities-sheets.tsx#L66) | — |
| H04811 | [useReducedMotionPreference](../../mobile/src/components/host/utilities-sheets.tsx#L90) | — |
| H04811 | [formatUtilityMonth](../../mobile/src/components/host/utilities-sheets.tsx#L193) | `currentMonth` |
| H04812 | [useReducedMotionPreference](../../mobile/src/components/host/utilities-sheets.tsx#L229) | — |
| H04812 | [listDatesInRange](../../mobile/src/components/host/utilities-sheets.tsx#L232) | `minDate, maxDate` |
| H04812 | [formatIsoDateVi](../../mobile/src/components/host/utilities-sheets.tsx#L245) | `minDate` |
| H04812 | [formatIsoDateVi](../../mobile/src/components/host/utilities-sheets.tsx#L245) | `maxDate` |
| H04812 | [formatIsoDateVi](../../mobile/src/components/host/utilities-sheets.tsx#L263) | `iso` |
| H04814 | [useReducedMotionPreference](../../mobile/src/components/host/utilities-sheets.tsx#L347) | — |
| H04815 | [useReducedMotionPreference](../../mobile/src/components/host/utilities-sheets.tsx#L511) | — |
| H04815 | [formatUtilityMonth](../../mobile/src/components/host/utilities-sheets.tsx#L551) | `month` |
| H04815 | [formatUtilityMonth](../../mobile/src/components/host/utilities-sheets.tsx#L561) | `month` |
| H04815 | [formatIsoDateVi](../../mobile/src/components/host/utilities-sheets.tsx#L566) | `first.draft.readOn` |
| H04815 | [formatMeterUsage](../../mobile/src/components/host/utilities-sheets.tsx#L570) | `first.validation.electricityUsage` |
| H04815 | [formatVndAmount](../../mobile/src/components/host/utilities-sheets.tsx#L577) | `first.validation.electricityAmount` |
| H04815 | [waterModeLabel](../../mobile/src/components/host/utilities-sheets.tsx#L582) | `first.draft.waterMode` |
| H04815 | [formatMeterUsage](../../mobile/src/components/host/utilities-sheets.tsx#L586) | `first.validation.waterUsage` |
| H04815 | [formatVndAmount](../../mobile/src/components/host/utilities-sheets.tsx#L601) | `first.validation.waterAmount` |
| H04815 | [formatVndAmount](../../mobile/src/components/host/utilities-sheets.tsx#L606) | `first.validation.totalAmount` |
| H04815 | [formatMeterUsage](../../mobile/src/components/host/utilities-sheets.tsx#L619) | `item.validation.electricityUsage` |
| H04815 | [formatMeterUsage](../../mobile/src/components/host/utilities-sheets.tsx#L621) | `item.validation.waterUsage` |
| H04815 | [waterModeLabel](../../mobile/src/components/host/utilities-sheets.tsx#L622) | `item.draft.waterMode` |
| H04815 | [formatVndAmount](../../mobile/src/components/host/utilities-sheets.tsx#L625) | `item.validation.totalAmount` |
| H04815 | [formatVndAmount](../../mobile/src/components/host/utilities-sheets.tsx#L631) | `grandTotal` |
| H04816 | [useReducedMotionPreference](../../mobile/src/components/host/utilities-sheets.tsx#L693) | — |
| H04817 | [useReducedMotionPreference](../../mobile/src/components/host/utility-room-card.tsx#L77) | — |
| H04817 | [isUtilityRowFinal](../../mobile/src/components/host/utility-room-card.tsx#L78) | `row` |
| H04817 | [formatMeterUsage](../../mobile/src/components/host/utility-room-card.tsx#L112) | `validation.waterUsage` |
| H04817 | [formatIsoDateVi](../../mobile/src/components/host/utility-room-card.tsx#L156) | `row.saved.readOn` |
| H04817 | [formatMeterUsage](../../mobile/src/components/host/utility-room-card.tsx#L162) | `validation.electricityUsage` |
| H04817 | [formatVndAmount](../../mobile/src/components/host/utility-room-card.tsx#L164) | `totalAmount` |
| H04817 | [formatIsoDateVi](../../mobile/src/components/host/utility-room-card.tsx#L188) | `row.periodStart` |
| H04817 | [formatIsoDateVi](../../mobile/src/components/host/utility-room-card.tsx#L188) | `row.periodEnd` |
| H04817 | [formatIsoDateVi](../../mobile/src/components/host/utility-room-card.tsx#L191) | `carriedDate` |
| H04817 | [formatIsoDateVi](../../mobile/src/components/host/utility-room-card.tsx#L193) | `row.previousReadOn` |
| H04817 | [formatIsoDateVi](../../mobile/src/components/host/utility-room-card.tsx#L211) | `row.saved?.readOn` |
| H04817 | [formatMeterUsage](../../mobile/src/components/host/utility-room-card.tsx#L230) | `validation.electricityUsage` |
| H04817 | [formatVndAmount](../../mobile/src/components/host/utility-room-card.tsx#L231) | `row.saved?.electricityRate` |
| H04817 | [formatVndAmount](../../mobile/src/components/host/utility-room-card.tsx#L237) | `electricityAmount` |
| H04817 | [waterModeLabel](../../mobile/src/components/host/utility-room-card.tsx#L245) | `row.saved?.waterMode` |
| H04817 | [formatMeterUsage](../../mobile/src/components/host/utility-room-card.tsx#L252) | `validation.waterUsage` |
| H04817 | [formatVndAmount](../../mobile/src/components/host/utility-room-card.tsx#L263) | `row.saved?.waterRate` |
| H04817 | [formatVndAmount](../../mobile/src/components/host/utility-room-card.tsx#L268) | `waterAmount` |
| H04817 | [formatVndAmount](../../mobile/src/components/host/utility-room-card.tsx#L276) | `totalAmount` |
| H04817 | [formatIsoDateVi](../../mobile/src/components/host/utility-room-card.tsx#L333) | `draft.readOn` |
| H04817 | [sanitizeDecimalInput](../../mobile/src/components/host/utility-room-card.tsx#L358) | `val` |
| H04817 | [sanitizeDecimalInput](../../mobile/src/components/host/utility-room-card.tsx#L377) | `val` |
| H04817 | [sanitizeIntegerInput](../../mobile/src/components/host/utility-room-card.tsx#L397) | `val` |
| H04817 | [formatMeterUsage](../../mobile/src/components/host/utility-room-card.tsx#L409) | `validation.electricityUsage` |
| H04817 | [formatVndAmount](../../mobile/src/components/host/utility-room-card.tsx#L411) | `electricityAmount` |
| H04817 | [sanitizeDecimalInput](../../mobile/src/components/host/utility-room-card.tsx#L453) | `val` |
| H04817 | [sanitizeDecimalInput](../../mobile/src/components/host/utility-room-card.tsx#L472) | `val` |
| H04817 | [sanitizeIntegerInput](../../mobile/src/components/host/utility-room-card.tsx#L494) | `val, 3` |
| H04817 | [sanitizeIntegerInput](../../mobile/src/components/host/utility-room-card.tsx#L524) | `val` |
| H04817 | [formatMeterUsage](../../mobile/src/components/host/utility-room-card.tsx#L537) | `validation.waterUsage` |
| H04817 | [formatVndAmount](../../mobile/src/components/host/utility-room-card.tsx#L542) | `waterAmount` |
| H04817 | [formatVndAmount](../../mobile/src/components/host/utility-room-card.tsx#L550) | `electricityAmount` |
| H04817 | [formatVndAmount](../../mobile/src/components/host/utility-room-card.tsx#L554) | `waterAmount` |
| H04817 | [formatVndAmount](../../mobile/src/components/host/utility-room-card.tsx#L559) | `totalAmount` |
| H05683 | [hostRequest](../../mobile/src/services/room-utilities-api.ts#L49) | `…, token, signal, undefined, …` |
| H05683 | [validateLedger](../../mobile/src/services/room-utilities-api.ts#L56) | `data` |
| H05684 | [hostRequest](../../mobile/src/services/room-utilities-api.ts#L70) | `…, token, signal, request, …` |
| H05684 | [validateLedger](../../mobile/src/services/room-utilities-api.ts#L77) | `data` |
| H05686 | [draftFile](../../mobile/src/services/room-utilities-draft.ts#L33) | `userId, propertyId, month` |
| H05687 | [draftFile](../../mobile/src/services/room-utilities-draft.ts#L56) | `userId, propertyId, month` |
| H05688 | [draftFile](../../mobile/src/services/room-utilities-draft.ts#L70) | `userId, propertyId, month` |
| H05688 | [file.delete](../../mobile/src/services/room-utilities-draft.ts#L71) | — |
| H05690 | [key](../../mobile/src/services/room-utilities-draft.web.ts#L27) | `userId, propertyId, month` |
| H05691 | [key](../../mobile/src/services/room-utilities-draft.web.ts#L43) | `userId, propertyId, month` |
| H05692 | [key](../../mobile/src/services/room-utilities-draft.web.ts#L55) | `userId, propertyId, month` |
| H05695 | [utilityCurrentMonth](../../mobile/src/services/room-utilities.ts#L223) | — |
| H05705 | [formatVietnameseInteger](../../mobile/src/services/room-utilities.ts#L343) | `abs / 1000n` |
| H05706 | [formatVietnameseInteger](../../mobile/src/services/room-utilities.ts#L359) | `val` |
| H05710 | [textValue](../../mobile/src/services/room-utilities.ts#L421) | `saved?.electricityStart ?? preceding?.electricityEnd ?? row.suggestedElectricityStart` |
| H05710 | [textValue](../../mobile/src/services/room-utilities.ts#L424) | `saved?.electricityEnd` |
| H05710 | [textValue](../../mobile/src/services/room-utilities.ts#L425) | `saved?.electricityRate ?? row.defaultElectricityRate` |
| H05710 | [textValue](../../mobile/src/services/room-utilities.ts#L427) | `saved?.waterStart ?? preceding?.waterEnd ?? row.suggestedWaterStart` |
| H05710 | [textValue](../../mobile/src/services/room-utilities.ts#L430) | `saved?.waterEnd` |
| H05710 | [textValue](../../mobile/src/services/room-utilities.ts#L431) | `saved?.waterRate ?? row.defaultWaterRate` |
| H05710 | [textValue](../../mobile/src/services/room-utilities.ts#L432) | `saved?.occupantCount` |
| H05710 | [utilityOccupantCount](../../mobile/src/services/room-utilities.ts#L434) | `row, readOn` |
| H05711 | [buildUtilityDraft](../../mobile/src/services/room-utilities.ts#L451) | `row, null, preceding` |
| H05711 | [buildUtilityDraft](../../mobile/src/services/room-utilities.ts#L452) | `row, changes, preceding` |
| H05712 | [computeMeter](../../mobile/src/services/room-utilities.ts#L506) | `…, …` |
| H05712 | [computeMeter](../../mobile/src/services/room-utilities.ts#L511) | `…, …` |
| H05712 | [charge](../../mobile/src/services/room-utilities.ts#L539) | `electricityUsage, …` |
| H05712 | [charge](../../mobile/src/services/room-utilities.ts#L540) | `waterQuantityMilli, …` |
| H05713 | [parseMeterMilliUnits](../../mobile/src/services/room-utilities.ts#L486) | `startVal` |
| H05713 | [parseMeterMilliUnits](../../mobile/src/services/room-utilities.ts#L487) | `endVal` |
| H05715 | [assessUtilityDraft](../../mobile/src/services/room-utilities.ts#L562) | `draft` |
| H05715 | [formatIsoDateVi](../../mobile/src/services/room-utilities.ts#L567) | `row.periodStart` |
| H05715 | [formatIsoDateVi](../../mobile/src/services/room-utilities.ts#L567) | `row.latestReadOn` |
| H05716 | [previousDay](../../mobile/src/services/room-utilities.ts#L601) | `row.periodStart!` |
| H05716 | [hasRealUtilityEdit](../../mobile/src/services/room-utilities.ts#L602) | `candidate, edits[utilityRowKey(candidate)]` |
| H05716 | [utilityRowKey](../../mobile/src/services/room-utilities.ts#L602) | `candidate` |
| H05716 | [buildUtilityDraft](../../mobile/src/services/room-utilities.ts#L605) | `prior, edits[utilityRowKey(prior)]` |
| H05716 | [utilityRowKey](../../mobile/src/services/room-utilities.ts#L605) | `prior` |
| H05717 | [utilityRowKey](../../mobile/src/services/room-utilities.ts#L630) | `row` |
| H05717 | [hasRealUtilityEdit](../../mobile/src/services/room-utilities.ts#L631) | `row, edits[key]` |
| H05717 | [buildUtilityDraft](../../mobile/src/services/room-utilities.ts#L632) | `row, edits[key]` |
| H05717 | [validateUtilityRow](../../mobile/src/services/room-utilities.ts#L633) | `row, draft` |
| H05717 | [utilityRowKey](../../mobile/src/services/room-utilities.ts#L637) | `row` |
| H05717 | [findCarriedHandover](../../mobile/src/services/room-utilities.ts#L638) | `row, rows, edits` |
| H05717 | [hasRealUtilityEdit](../../mobile/src/services/room-utilities.ts#L639) | `row, edits[key], linkedDraft` |
| H05717 | [buildUtilityDraft](../../mobile/src/services/room-utilities.ts#L640) | `row, edits[key], linkedDraft` |
| H05717 | [validateUtilityRow](../../mobile/src/services/room-utilities.ts#L641) | `row, draft` |
| H05717 | [utilityRowKey](../../mobile/src/services/room-utilities.ts#L643) | `priorRow` |
| H05718 | [partitionUtilitySaveBatch](../../mobile/src/services/room-utilities.ts#L673) | `rows, edits` |
| H05718 | [isUtilityRowFinal](../../mobile/src/services/room-utilities.ts#L680) | `row` |
| H05721 | [foldVietnamese](../../mobile/src/services/room-utilities.ts#L742) | `filter.search` |
| H05721 | [utilityRowKey](../../mobile/src/services/room-utilities.ts#L748) | `row` |
| H05721 | [findCarriedHandover](../../mobile/src/services/room-utilities.ts#L749) | `row, rows, edits` |
| H05721 | [hasRealUtilityEdit](../../mobile/src/services/room-utilities.ts#L750) | `row, edits[key], linkedDraft` |
| H05721 | [isUtilityRowFinal](../../mobile/src/services/room-utilities.ts#L752) | `row` |
| H05721 | [isUtilityRowFinal](../../mobile/src/services/room-utilities.ts#L753) | `row` |
| H05721 | [foldVietnamese](../../mobile/src/services/room-utilities.ts#L760) | `…` |
| H05722 | [utilityRowKey](../../mobile/src/services/room-utilities.ts#L780) | `r` |
| H05723 | [hasRealUtilityEdit](../../mobile/src/services/room-utilities.ts#L791) | `row, edits[utilityRowKey(row)]` |
| H05723 | [utilityRowKey](../../mobile/src/services/room-utilities.ts#L791) | `row` |
| H05723 | [isUtilityRowFinal](../../mobile/src/services/room-utilities.ts#L792) | `row` |
| H06430 | [utilities.list](../../src/main/java/org/hlrcs/controller/RoomUtilityController.java#L38) | `propertyId, month` |
| H06431 | [utilities.save](../../src/main/java/org/hlrcs/controller/RoomUtilityController.java#L53) | `request` |
| H06482 | [configService.getConfig](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L45) | `propertyId, month` |
| H06483 | [configService.saveConfig](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L61) | `request` |
| H06484 | [utilityService.electricityLedger](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L78) | `propertyId, month` |
| H06485 | [utilityService.saveElectricity](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L94) | `request` |
| H06486 | [utilityService.recordMeterBaseline](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L110) | `UtilityType.ELECTRICITY, request` |
| H06487 | [utilityService.history](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L127) | `propertyId, roomId, UtilityType.ELECTRICITY` |
| H06488 | [utilityService.waterLedger](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L144) | `propertyId, month` |
| H06489 | [utilityService.saveWater](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L160) | `request` |
| H06490 | [utilityService.recordMeterBaseline](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L176) | `UtilityType.WATER, request` |
| H06491 | [utilityService.history](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L193) | `propertyId, roomId, UtilityType.WATER` |
| H06492 | [notificationService.notifyUtilityReadings](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L209) | `request.propertyId(), request.month(), request.utilityType(), request.tenancyKeys()` |
| H08449 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L91) | — |
| H08449 | [buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L92) | `propertyId, monthParam, ownerId` |
| H08450 | [resolveForMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L103) | `propertyId, ownerId, month` |
| H08452 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L131) | — |
| H08452 | [ownedProperty](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L132) | `request.propertyId(), ownerId` |
| H08452 | [editable](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L133) | `property` |
| H08452 | [parseMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L140) | `request.effectiveFromMonth()` |
| H08452 | [resolveForMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L157) | `property.getPropertyId(), ownerId, effectiveMonth` |
| H08452 | [configs.findByPropertyIdAndOwnerIdAndEffectiveFrom](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L159) | `property.getPropertyId(), ownerId, effectiveDate` |
| H08452 | [configs.saveAndFlush](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L187) | `target` |
| H08452 | [configs.findByPropertyIdAndOwnerIdOrderByEffectiveFromDescIdDesc](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L190) | `property.getPropertyId(), ownerId` |
| H08452 | [buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L200) | `property.getPropertyId(), effectiveMonth.toString(), ownerId` |
| H08453 | [ownedProperty](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L211) | `propertyId, ownerId` |
| H08453 | [parseMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L213) | `monthParam` |
| H08453 | [rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L215) | `propertyId, ownerId` |
| H08453 | [readings.findByOwnerIdAndRoomIdInAndBillingMonthBetween](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L221) | `ownerId, roomIds, currentMonth.atDay(1), currentMonth.atDay(1)` |
| H08453 | [configs.findByPropertyIdAndOwnerIdOrderByEffectiveFromDescIdDesc](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L229) | `propertyId, ownerId` |
| H08453 | [resolveForMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L230) | `propertyId, ownerId, targetMonth` |
| H08453 | [toItem](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L231) | `historyEntities.get(0)` |
| H08453 | [editable](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L237) | `property` |
| H08453 | [buildLegacyHint](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L246) | `propertyId` |
| H08454 | [roomTypes.findByProperty_PropertyId](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L258) | `propertyId` |
| H08909 | [scope](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L91) | `propertyId, period, ownerId` |
| H08909 | [stored](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L95) | `scope, target` |
| H08910 | [ledger](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L108) | `scope(propertyId, month(month), auth.getCurrentUser().getUserId())` |
| H08910 | [scope](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L108) | `propertyId, month(month), auth.getCurrentUser().getUserId()` |
| H08910 | [month](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L108) | `month` |
| H08910 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L108) | — |
| H08911 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L123) | — |
| H08911 | [month](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L124) | `request.month()` |
| H08911 | [request.month](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L124) | — |
| H08911 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L128) | `ownerId` |
| H08911 | [scope](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L129) | `request.propertyId(), month, ownerId` |
| H08911 | [editable](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L130) | `scope.property()` |
| H08911 | [previous](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L142) | `scope, existing.getRoomId(), existing.getTenancyId(), existing.getPeriodStart(), existing` |
| H08911 | [invalid](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L154) | `number, target.issue()` |
| H08911 | [stored](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L155) | `scope, target` |
| H08911 | [tenancyService.importContract](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L164) | `target.room(), contract` |
| H08911 | [fill](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L174) | `row, target, entry` |
| H08911 | [sameReading](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L181) | `baseline.electricityStart(), baseline.electricityEnd()` |
| H08911 | [sameReading](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L182) | `baseline.waterStart(), baseline.waterEnd()` |
| H08911 | [previous](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L183) | `scope, row.getRoomId(), row.getTenancyId(), row.getPeriodStart(), row` |
| H08911 | [invalid](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L184) | `labels.get(prior.getRoomId()), …` |
| H08911 | [validateContinuity](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L187) | `scope, changes, labels, dependencies` |
| H08911 | [ledger](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L189) | `scope(request.propertyId(), month, ownerId)` |
| H08911 | [scope](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L189) | `request.propertyId(), month, ownerId` |
| H08912 | [rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L205) | `propertyId, ownerId` |
| H08912 | [tenancies.findByOwnerIdAndRoomIdIn](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L208) | `ownerId, ids` |
| H08912 | [contracts.findByOwnerIdAndRoomIdIn](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L210) | `ownerId, ids` |
| H08912 | [tenancyService.versions](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L223) | `saved, contractsByRoom.getOrDefault(room.getRoomId(), Map.of())` |
| H08912 | [targets](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L228) | `room, leases, month, today` |
| H08913 | [later](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L250) | `first, lease.startDate()` |
| H08913 | [earlier](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L251) | `last, closed` |
| H08913 | [earlier](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L252) | `until, today` |
| H08913 | [overlaps](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L253) | `lease, other, from, until` |
| H08914 | [later](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L274) | `from, other.startDate()` |
| H08914 | [earlier](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L275) | `until, other.closedDate()` |
| H08915 | [editable](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L289) | `scope.property()` |
| H08915 | [row](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L290) | `scope, target` |
| H08916 | [stored](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L305) | `scope, target` |
| H08916 | [previous](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L306) | `scope, room.getRoomId(), target.tenancyId(), target.from(), stored` |
| H08916 | [lease.occupants](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L312) | — |
| H08916 | [lease.occupants](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L314) | — |
| H08916 | [waterMode](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L315) | `config, room.getRoomType()` |
| H08916 | [occupants](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L320) | `target, target.limit()` |
| H08919 | [previous](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L372) | `scope, row.getRoomId(), row.getTenancyId(), row.getPeriodStart(), row` |
| H08919 | [sameReading](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L376) | `row.getElectricityStart(), prior.getElectricityEnd()` |
| H08919 | [sameReading](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L377) | `row.getElectricityStart(), original.electricityStart()` |
| H08919 | [sameReading](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L378) | `prior.getElectricityEnd(), original.electricityEnd()` |
| H08919 | [sameReading](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L380) | `row.getWaterStart(), prior.getWaterEnd()` |
| H08919 | [sameReading](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L381) | `row.getWaterStart(), original.waterStart()` |
| H08919 | [sameReading](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L381) | `prior.getWaterEnd(), original.waterEnd()` |
| H08919 | [invalid](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L383) | `label, …` |
| H08921 | [invalid](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L407) | `number, …` |
| H08921 | [usage](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L414) | `entry.electricityStart(), entry.electricityEnd(), number, …` |
| H08921 | [amount](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L417) | `electricityUsage, entry.electricityRate()` |
| H08921 | [occupants](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L428) | `target, entry.readOn()` |
| H08921 | [usage](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L430) | `entry.waterStart(), entry.waterEnd(), number, …` |
| H08921 | [amount](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L436) | `waterQuantity, entry.waterRate()` |
| H08923 | [invalid](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L461) | `room, … + meter + …` |
| H08923 | [invalid](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L463) | `room, … + meter + …` |
| H09118 | [realtime.record](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L50) | `…, row.getId(), java.util.List.of(… + row.getOwnerId())` |
| H09119 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L276) | — |
| H09119 | [loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L277) | `propertyId, parseMonth(monthParam), ownerId, UtilityType.ELECTRICITY` |
| H09119 | [parseMonth](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L277) | `monthParam` |
| H09119 | [buildElectricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L278) | `scope` |
| H09120 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L293) | — |
| H09120 | [parseMonth](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L294) | `request.month()` |
| H09120 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L298) | `ownerId` |
| H09120 | [loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L299) | `request.propertyId(), month, ownerId, UtilityType.ELECTRICITY` |
| H09120 | [editable](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L300) | `scope.property()` |
| H09120 | [invalid](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L321) | `roomNo, target.issue() != null ? target.issue() : …` |
| H09120 | [findStored](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L324) | `scope, target` |
| H09120 | [invalid](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L335) | `roomNo, …` |
| H09120 | [electricityTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L338) | `scope, target` |
| H09120 | [invalid](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L339) | `roomNo, …` |
| H09120 | [resolvePreviousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L341) | `scope, target, row, UtilityType.ELECTRICITY` |
| H09120 | [invalid](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L343) | `roomNo, …` |
| H09120 | [invalid](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L346) | `roomNo, …` |
| H09120 | [materializeReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L351) | `scope, target, ownerId, month, readOn` |
| H09120 | [buildElectricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L373) | `loadScope(request.propertyId(), month, ownerId, UtilityType.ELECTRICITY)` |
| H09120 | [loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L373) | `request.propertyId(), month, ownerId, UtilityType.ELECTRICITY` |
| H09121 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L387) | — |
| H09121 | [loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L388) | `propertyId, parseMonth(monthParam), ownerId, UtilityType.WATER` |
| H09121 | [parseMonth](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L388) | `monthParam` |
| H09121 | [buildWaterLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L389) | `scope` |
| H09122 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L404) | — |
| H09122 | [parseMonth](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L405) | `request.month()` |
| H09122 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L409) | `ownerId` |
| H09122 | [loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L410) | `request.propertyId(), month, ownerId, UtilityType.WATER` |
| H09122 | [editable](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L411) | `scope.property()` |
| H09122 | [invalid](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L433) | `roomNo, target.issue() != null ? target.issue() : …` |
| H09122 | [findStored](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L436) | `scope, target` |
| H09122 | [invalid](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L447) | `roomNo, …` |
| H09122 | [waterTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L450) | `scope, target` |
| H09122 | [invalid](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L451) | `roomNo, …` |
| H09122 | [invalid](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L463) | `roomNo, …` |
| H09122 | [resolvePreviousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L465) | `scope, target, row, UtilityType.WATER` |
| H09122 | [invalid](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L467) | `roomNo, …` |
| H09122 | [invalid](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L470) | `roomNo, …` |
| H09122 | [countActiveOccupants](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L478) | `target, readOn` |
| H09122 | [materializeReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L485) | `scope, target, ownerId, month, readOn` |
| H09122 | [method.toLegacyMode](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L492) | — |
| H09122 | [buildWaterLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L508) | `loadScope(request.propertyId(), month, ownerId, UtilityType.WATER)` |
| H09122 | [loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L508) | `request.propertyId(), month, ownerId, UtilityType.WATER` |
| H09123 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L525) | — |
| H09123 | [editable](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L529) | `property` |
| H09123 | [contracts.findByIdAndOwnerId](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L563) | `cid, ownerId` |
| H09123 | [tenancyService.importContract](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L566) | `room, contract` |
| H09123 | [tenancies.saveAndFlush](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L582) | `matchedTenancy` |
| H09123 | [tenancies.saveAndFlush](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L592) | `matchedTenancy` |
| H09123 | [baselines.saveAndFlush](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L598) | `baseline` |
| H09124 | [loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L630) | `propertyId, month, ownerId, UtilityType.ELECTRICITY` |
| H09124 | [findStored](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L636) | `scope, target` |
| H09124 | [resolvePreviousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L640) | `scope, target, row, UtilityType.ELECTRICITY` |
| H09124 | [electricityTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L648) | `scope, target` |
| H09124 | [materializeReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L652) | `scope, target, ownerId, month, checkoutDate` |
| H09124 | [readings.saveAndFlush](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L666) | `row` |
| H09124 | [readingChanged](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L667) | `row` |
| H09125 | [loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L684) | `propertyId, month, ownerId, UtilityType.WATER` |
| H09125 | [waterTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L689) | `scope, target` |
| H09125 | [findStored](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L692) | `scope, target` |
| H09125 | [resolvePreviousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L696) | `scope, target, row, UtilityType.WATER` |
| H09125 | [materializeReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L706) | `scope, target, ownerId, month, checkoutDate` |
| H09125 | [readings.saveAndFlush](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L724) | `row` |
| H09125 | [readingChanged](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L725) | `row` |
| H09126 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L742) | — |
| H09126 | [rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L746) | `propertyId, ownerId` |
| H09126 | [WaterCalculationMethod.fromLegacyMode](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L773) | `r.getWaterMode()` |
| H09126 | [baselines.findByOwnerIdAndRoomIdAndUtilityTypeOrderByEffectiveDateDescIdDesc](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L781) | `ownerId, roomId, utilityType` |
| H09126 | [baselines.findByOwnerIdAndPropertyIdAndUtilityTypeOrderByEffectiveDateDescIdDesc](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L782) | `ownerId, propertyId, utilityType` |
| H09127 | [rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L808) | `propertyId, ownerId` |
| H09127 | [configService.resolveForMonth](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L809) | `propertyId, ownerId, month` |
| H09127 | [tenancies.findByOwnerIdAndRoomIdIn](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L816) | `ownerId, ids` |
| H09127 | [contracts.findByOwnerIdAndRoomIdIn](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L821) | `ownerId, ids` |
| H09127 | [tenancyService.versions](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L839) | `saved, contractsByRoom.getOrDefault(room.getRoomId(), Map.of())` |
| H09127 | [buildTargets](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L845) | `room, leases, month, today` |
| H09127 | [baselines.findByOwnerIdAndRoomIdInAndUtilityTypeOrderByEffectiveDateDescIdDesc](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L857) | `ownerId, ids, utilityType` |
| H09127 | [bills.findByOwnerIdAndPropertyIdAndBillingMonthOrderByRoomNumberAscIdDesc](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L863) | `ownerId, propertyId, month.atDay(1)` |
| H09128 | [later](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L894) | `first, lease.startDate()` |
| H09128 | [earlier](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L895) | `last, closed` |
| H09128 | [earlier](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L896) | `until, today` |
| H09128 | [overlaps](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L897) | `lease, other, from, until` |
| H09129 | [editable](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L931) | `scope.property()` |
| H09129 | [primaryTenantName](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L949) | `target.lease()` |
| H09129 | [formatContractCode](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L950) | `scope.contractById().get(target.lease().contractId())` |
| H09129 | [findStored](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L959) | `scope, target` |
| H09129 | [electricityTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L964) | `scope, target` |
| H09129 | [resolvePreviousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L977) | `scope, target, stored, UtilityType.ELECTRICITY` |
| H09130 | [resolveElectricityTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1054) | `contractDetails(scope, target), scope.activeConfig()` |
| H09130 | [contractDetails](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1054) | `scope, target` |
| H09132 | [resolveWaterTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1079) | `contractDetails(scope, target), scope.activeConfig()` |
| H09132 | [contractDetails](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1079) | `scope, target` |
| H09133 | [contractDetails](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1091) | `scope.contractById().get(target.lease().contractId())` |
| H09134 | [tenancyService.details](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1102) | `contract` |
| H09135 | [WaterCalculationMethod.fromContractUnit](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1114) | `details.waterUnit()` |
| H09136 | [editable](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1132) | `scope.property()` |
| H09136 | [buildWaterRow](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1133) | `scope, target` |
| H09137 | [formatContractCode](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1187) | `scope.contractById().get(lease.contractId())` |
| H09137 | [countActiveOccupants](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1188) | `target, target.limit()` |
| H09137 | [findStored](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1189) | `scope, target` |
| H09137 | [WaterCalculationMethod.fromLegacyMode](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1193) | `stored.getWaterMode()` |
| H09137 | [waterTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1194) | `scope, target` |
| H09137 | [method.toLegacyMode](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1198) | — |
| H09137 | [resolvePreviousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1201) | `scope, target, stored, UtilityType.WATER` |
| H09137 | [primaryTenantName](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1232) | `lease` |
| H09137 | [hasMidPeriodOccupantChange](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1236) | `target` |
| H09137 | [activeOccupantNames](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1236) | `target, target.limit()` |
| H09138 | [resolvePreviousElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1252) | `scope, target, current` |
| H09138 | [resolvePreviousWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1254) | `scope, target, current` |
| H09139 | [formatContractCode](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1272) | `contract` |
| H09139 | [contractDetails](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1339) | `contract` |
| H09139 | [findPreviousTenantFinalElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1363) | `scope, roomId, tenancyId, leaseStart` |
| H09139 | [findPreviousTenantFinalElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1393) | `scope, roomId, tenancyId, leaseStart` |
| H09142 | [formatContractCode](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1474) | `contract` |
| H09142 | [findPreviousTenantFinalWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1556) | `scope, roomId, tenancyId, leaseStart` |
| H09142 | [findPreviousTenantFinalWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1585) | `scope, roomId, tenancyId, leaseStart` |
| H09144 | [tenancyService.importContract](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1651) | `target.room(), contract` |
| H09150 | [later](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1748) | `from, other.startDate()` |
| H09150 | [earlier](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1749) | `until, other.closedDate()` |
| H10117 | [users.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L62) | `…` |
| H10118 | [http.send](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L81) | `…, HttpResponse.BodyHandlers.ofString()` |
| H10119 | [host](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L89) | — |
| H10119 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L90) | `owner` |
| H10119 | [properties.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L94) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H10119 | [types.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L95) | `RoomType.builder().property(property).roomType(…).price(new BigDecimal(…)).build()` |
| H10119 | [rooms.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L98) | `…` |
| H10119 | [contracts.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L115) | `contract` |
| H10119 | [tenancies.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L125) | `lease` |
| H10119 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L130) | `token, …, ledgerUrl, null` |
| H10119 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L145) | `token, …, saveUrl, …` |
| H10119 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L148) | `token, …, saveUrl, …` |
| H10119 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L153) | `token, …, …, Map.of(…, property.getPropertyId(), …, month.toString(), …, 5000)` |
| H10119 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L156) | `token, …, … + entries.get(1).get(…) + … + entries.get(1).get(…) + …, Map.of(…, LocalDate.now(ZoneId.of(…)).toString(), …, 210)` |
| H10119 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L161) | `token, …, ledgerUrl, null` |
| H10120 | [host](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L175) | — |
| H10120 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L176) | `owner` |
| H10120 | [properties.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L180) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H10120 | [types.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L181) | `…` |
| H10120 | [rooms.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L187) | `…` |
| H10120 | [contracts.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L200) | `contract` |
| H10120 | [tenancies.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L211) | `lease` |
| H10120 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L220) | `token, …, ledgerUrl, null` |
| H10120 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L233) | `token, …, …, Map.of(…, property.getPropertyId(), …, month.toString(), …, …, …, 50000, …, 5)` |
| H10120 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L237) | `token, …, …, Map.of(…, property.getPropertyId(), …, month.toString(), …, true, …, entries)` |
| H10120 | [contracts.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L248) | `meterContract` |
| H10120 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L249) | `token, …, ledgerUrl, null` |
| H10121 | [host](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L257) | — |
| H10121 | [host](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L258) | — |
| H10121 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L259) | `owner` |
| H10121 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L260) | `other` |
| H10121 | [properties.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L266) | `Property.builder().owner(owner).name(…).address(…).status(…).build()` |
| H10121 | [types.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L267) | `RoomType.builder().property(prop).roomType(…).price(new BigDecimal(…)).build()` |
| H10121 | [rooms.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L268) | `…` |
| H10121 | [tenancies.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L280) | `lease` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L284) | `token, …, … + prop.getPropertyId() + … + ym, null` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L289) | `otherToken, …, … + prop.getPropertyId(), null` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L292) | `token, …, …, Map.of(…, prop.getPropertyId(), …, 3500, …, …, …, 80000, …, ym)` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L303) | `token, …, … + prop.getPropertyId() + … + ym, null` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L308) | `token, …, …, …` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L315) | `token, …, …, …` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L323) | `token, …, …, …` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L330) | `token, …, …, …` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L341) | `token, …, … + prop.getPropertyId() + … + ym, null` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L345) | `token, …, …, …` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L355) | `token, …, …, …` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L362) | `token, …, … + prop.getPropertyId() + … + ym, null` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L371) | `token, …, …, Map.of(…, period, …, 1, …, 5, …, startOfMonth.toString())` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L374) | `token, …, …, …` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L383) | `token, …, … + mainData.path(…).asLong() + …, Map.of(…, mainData.path(…).asLong())` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L387) | `token, …, …, …` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L396) | `token, …, …, …` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L408) | `token, …, …, Map.of(…, prop.getPropertyId(), …, 4000, …, …, …, 100000, …, nextMonth)` |
| H10121 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L415) | `token, …, … + prop.getPropertyId() + … + ym, null` |
| H10122 | [host](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L423) | — |
| H10122 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L424) | `owner` |
| H10122 | [properties.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L429) | `Property.builder().owner(owner).name(…).address(…).status(…).build()` |
| H10122 | [types.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L430) | `RoomType.builder().property(prop).roomType(…).price(new BigDecimal(…)).build()` |
| H10122 | [rooms.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L431) | `…` |
| H10122 | [tenancies.save](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L442) | `lease` |
| H10122 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L446) | `token, …, …, Map.of(…, prop.getPropertyId(), …, 3000, …, ym)` |
| H10122 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L455) | `token, …, …, Map.of(…, prop.getPropertyId(), …, …, …, 30000, …, 5, …, ym)` |
| H10122 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L470) | `token, …, …, …` |
| H10122 | [call](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L476) | `token, …, …, …` |
