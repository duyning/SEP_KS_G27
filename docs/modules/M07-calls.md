# M07 · Gói chủ trọ và quản trị

Tìm mã H để tra ngược điểm gọi. Các kiểu dữ liệu và điều kiện là phần trích của khai báo hoặc thân hàm. Dấu … thay cho literal hoặc phần rút gọn. Khi nhiều overload cùng tên, mở dòng định nghĩa để kiểm tra. Các liên kết sâu được giới hạn theo cột, danh sách lời gọi bên dưới chứa đối số.

[Tiến độ chung](../DOCUMENTATION_PROGRESS.md) · [Tệp](../FILE_INDEX.md) · [Điểm vào HTTP](../API_DOCUMENTATION.md)


## [frontend/scripts/check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00061 overview](../../frontend/scripts/check-admin-and-role-login.cjs#L20) | — | — | `ConditionalExpression` | — | — | `mode==='empty'` |
| [H00062 ok](../../frontend/scripts/check-admin-and-role-login.cjs#L21) | — | `data` | `CallExpression` | — | — | — |
| [H00063 signOut](../../frontend/scripts/check-admin-and-role-login.cjs#L37) | — | — | — | — | — | — |
| [H00064 login](../../frontend/scripts/check-admin-and-role-login.cjs#L45) | — | `actor` | — | — | — | — |

## [frontend/scripts/check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00174 ok](../../frontend/scripts/check-host-dashboard-mobile.cjs#L43) | — | `value` | `CallExpression` | — | — | — |
| [H00175 fits](../../frontend/scripts/check-host-dashboard-mobile.cjs#L60) | — | `label` | `LogicalExpression` | — | — | — |

## [frontend/scripts/check-host-dashboard.cjs](../../frontend/scripts/check-host-dashboard.cjs)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00176 main](../../frontend/scripts/check-host-dashboard.cjs#L19) | — | — | `ObjectExpression` | — | — | `!data.properties.length && !data.pendingRegistrationCount` · `width === 390` · `[1536,390].includes(width)` |

## [frontend/src/components/AdminServiceSummary.jsx](../../frontend/src/components/AdminServiceSummary.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00368 AdminServiceSummary](../../frontend/src/components/AdminServiceSummary.jsx#L23) | — | — | `ArrowFunctionExpression` · `JSXElement` | [H00369 load](../../frontend/src/components/AdminServiceSummary.jsx#L32)<br>[H01934 useServiceLive](../../frontend/src/hooks/useServiceLive.js#L21) | — | `!c.signal.aborted` · `data` |
| [H00369 load](../../frontend/src/components/AdminServiceSummary.jsx#L32) | [H00368 AdminServiceSummary](../../frontend/src/components/AdminServiceSummary.jsx#L23) | `signal` | `CallExpression` | [H03469 serviceReviewApi.list](../../frontend/src/services/service-review.js#L67)<br>[H03423 serviceFeedbackApi.complaints](../../frontend/src/services/service-feedback.js#L98) | — | — |
| [H00370 apply](../../frontend/src/components/AdminServiceSummary.jsx#L38) | — | `[applications, reports]` | — | — | — | — |

## [frontend/src/components/HostPlanCard.jsx](../../frontend/src/components/HostPlanCard.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00602 planFeatures](../../frontend/src/components/HostPlanCard.jsx#L17) | [H00604 HostPlanCard](../../frontend/src/components/HostPlanCard.jsx#L32) | `p` | `CallExpression` | — | — | — |
| [H00603 planLimits](../../frontend/src/components/HostPlanCard.jsx#L25) | [H00604 HostPlanCard](../../frontend/src/components/HostPlanCard.jsx#L32) | `p` | `CallExpression` | — | — | `p[key]==null` |
| [H00604 HostPlanCard](../../frontend/src/components/HostPlanCard.jsx#L32) | — | `{plan,current,admin,onEdit,onToggle,busy}` | `JSXElement` | [H00602 planFeatures](../../frontend/src/components/HostPlanCard.jsx#L17)<br>[H00603 planLimits](../../frontend/src/components/HostPlanCard.jsx#L25) | — | `current` · `free` · `plan.active` · `features.includes(key)` · `admin` |

## [frontend/src/components/HostPlans.jsx](../../frontend/src/components/HostPlans.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00605 planApi.catalog](../../frontend/src/components/HostPlans.jsx#L54) | — | — | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00148` | — |
| [H00606 planApi.overview](../../frontend/src/components/HostPlans.jsx#L56) | [H02086 AdminHostPlansPage](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L44) | — | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00150` | — |
| [H00607 planApi.mine](../../frontend/src/components/HostPlans.jsx#L58) | [H00614 HostPlanProvider](../../frontend/src/components/HostPlans.jsx#L110) | — | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00149` | — |
| [H00608 planApi.list](../../frontend/src/components/HostPlans.jsx#L60) | [H02086 AdminHostPlansPage](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L44) | — | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00151` | — |
| [H00609 planApi.save](../../frontend/src/components/HostPlans.jsx#L67) | [H02091 handleSavePlan](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L155)<br>[H02093 handleConfirmToggle](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L204) | `id, body` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | — | `id` |
| [H00610 planApi.hosts](../../frontend/src/components/HostPlans.jsx#L77) | — | `q` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | — | — |
| [H00611 planApi.status](../../frontend/src/components/HostPlans.jsx#L83) | — | `id` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00155` | — |
| [H00612 planApi.grant](../../frontend/src/components/HostPlans.jsx#L89) | [H02092 handleConfirmGrant](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L180) | `id, body` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | — | — |
| [H00613 planApi.revoke](../../frontend/src/components/HostPlans.jsx#L96) | [H02094 handleConfirmRevoke](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L238) | `id` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00157` | — |
| [H00614 HostPlanProvider](../../frontend/src/components/HostPlans.jsx#L110) | — | `{ children }` | `Identifier` · `ArrowFunctionExpression` · `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H00607 planApi.mine](../../frontend/src/components/HostPlans.jsx#L58)<br>[H00615 load](../../frontend/src/components/HostPlans.jsx#L126)<br>[H01939 useViewingUpdates](../../frontend/src/hooks/useViewingUpdates.js#L16)<br>[H01933 useRealtime](../../frontend/src/hooks/useRealtime.js#L19) | — | `version === requestVersion.current` · `e` |
| [H00615 load](../../frontend/src/components/HostPlans.jsx#L126) | [H00614 HostPlanProvider](../../frontend/src/components/HostPlans.jsx#L110) | — | `Identifier` | — | — | `version === requestVersion.current` · `e` |
| [H00616 remaining](../../frontend/src/components/HostPlans.jsx#L159) | — | `resource` | `CallExpression` | [H01783 remainingHostQuota](../../frontend/src/components/subscription/subscription-helpers.js#L175) | — | — |
| [H00617 has](../../frontend/src/components/HostPlans.jsx#L164) | — | `feature` | `CallExpression` | [H01777 hasHostPlanFeature](../../frontend/src/components/subscription/subscription-helpers.js#L90) | — | — |
| [H00618 useHostPlan](../../frontend/src/components/HostPlans.jsx#L177) | [H00619 HostFeatureGate](../../frontend/src/components/HostPlans.jsx#L185)<br>[H00621 HostPlanPage](../../frontend/src/components/HostPlans.jsx#L229)<br>[H00648 MultiFloorRoomSetup](../../frontend/src/components/MultiFloorRoomSetup.jsx#L295)<br>[H00866 RoomDepositTools](../../frontend/src/components/RoomDepositTools.jsx#L30)<br>[H00933 RoomTypeCreateModal](../../frontend/src/components/RoomTypeCreateModal.jsx#L90)<br>[H00996 SepaySettings](../../frontend/src/components/SepaySettings.jsx#L65)<br>[H01580 PropertyApplicationStatusPage](../../frontend/src/components/property-application/PropertyApplicationStatusPage.jsx#L104)<br>[H01944 OperationsLayout](../../frontend/src/layouts/PortalLayout.jsx#L163)<br>[H02128 HostDashboardContent](../../frontend/src/pages/host/HostDashboardPage.jsx#L57)<br>[H02146 HostPropertyCreatePage](../../frontend/src/pages/host/HostPropertyCreatePage.jsx#L51)<br>[H02172 HostPropertyContent](../../frontend/src/pages/host/HostPropertyPage.jsx#L707)<br>[H02208 RoomTypesContent](../../frontend/src/pages/host/HostRoomTypesPage.jsx#L186)<br>[H02226 RoomsContent](../../frontend/src/pages/host/HostRoomsPage.jsx#L219) | — | `CallExpression` | — | — | — |
| [H00619 HostFeatureGate](../../frontend/src/components/HostPlans.jsx#L185) | — | `{ feature, path = …, children }` | `NullLiteral` · `JSXElement` · `Identifier` | [H00618 useHostPlan](../../frontend/src/components/HostPlans.jsx#L177)<br>[H01765 resolveFeatureGateConfig](../../frontend/src/components/subscription/feature-gate-config.js#L196) | — | `!plan` · `plan.loading` · `plan.error` · `plan.has(feature)` |
| [H00620 HostPlanRouteGate](../../frontend/src/components/HostPlans.jsx#L211) | — | `{ path, children }` | `ConditionalExpression` | [H01776 hostFeatureForPath](../../frontend/src/components/subscription/subscription-helpers.js#L79) | — | `feature` |
| [H00621 HostPlanPage](../../frontend/src/components/HostPlans.jsx#L229) | — | — | `Identifier` · `CallExpression` · `ArrowFunctionExpression` · `JSXElement` | [H00618 useHostPlan](../../frontend/src/components/HostPlans.jsx#L177)<br>[H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H01765 resolveFeatureGateConfig](../../frontend/src/components/subscription/feature-gate-config.js#L196)<br>[H01744 useHostPlanCheckout](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L105)<br>[H00623 loadCatalog](../../frontend/src/components/HostPlans.jsx#L275)<br>[H01933 useRealtime](../../frontend/src/hooks/useRealtime.js#L19)<br>[H01768 findPlansSupportingFeature](../../frontend/src/components/subscription/feature-gate-config.js#L313)<br>[H01778 isFreePlan](../../frontend/src/components/subscription/subscription-helpers.js#L108)<br>[H01787 shouldShowConsultationCard](../../frontend/src/components/subscription/subscription-helpers.js#L316)<br>[H01780 formatVndPrice](../../frontend/src/components/subscription/subscription-helpers.js#L133)<br>[H01785 isPlanCurrentForAccess](../../frontend/src/components/subscription/subscription-helpers.js#L217) | — | `Object.hasOwn(SUBSCRIPTION_FEATURE_META, rawUnlock)` · `biểu thức tại dòng 152` · `unlockFeature` · `Array.isArray(rows)` · `!inFlightRef.current` · `inFlightRef.current` · `supportingPlans.length` · `showConsultation` … |
| [H00622 dismissUnlockContext](../../frontend/src/components/HostPlans.jsx#L259) | [E00377](../../frontend/src/components/HostPlans.jsx#L443) | — | `Identifier` | — | — | — |
| [H00623 loadCatalog](../../frontend/src/components/HostPlans.jsx#L275) | [H00621 HostPlanPage](../../frontend/src/components/HostPlans.jsx#L229)<br>[H00624 onFocus](../../frontend/src/components/HostPlans.jsx#L303) | — | `CallExpression` | — | — | `Array.isArray(rows)` |
| [H00624 onFocus](../../frontend/src/components/HostPlans.jsx#L303) | — | — | — | [H00623 loadCatalog](../../frontend/src/components/HostPlans.jsx#L275) | — | `!inFlightRef.current` |
| [H00625 handleRefresh](../../frontend/src/components/HostPlans.jsx#L319) | [E00372](../../frontend/src/components/HostPlans.jsx#L371) · [E00379](../../frontend/src/components/HostPlans.jsx#L491) | — | — | — | — | `inFlightRef.current` |

## [frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx](../../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01157 AdminPlanCatalogCard](../../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx#L42) | — | `{ plan, onEdit, onToggle, busy }` | `JSXElement` | [H01778 isFreePlan](../../frontend/src/components/subscription/subscription-helpers.js#L108)<br>[H01779 extractPlanFeatures](../../frontend/src/components/subscription/subscription-helpers.js#L119)<br>[H01784 buildPlanQuotas](../../frontend/src/components/subscription/subscription-helpers.js#L188)<br>[H01780 formatVndPrice](../../frontend/src/components/subscription/subscription-helpers.js#L133)<br>[H01781 formatPlanCycle](../../frontend/src/components/subscription/subscription-helpers.js#L145) | — | `free` · `!plan.active` · `plan.active` · `item.key === 'maxProperties'` · `item.unlimited` |

## [frontend/src/components/admin-plans/AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01158 AssignPlanDrawer](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L48) | — | `{ initialHostId = …, knownHosts = [], plans = [], busy, serverError, onConfirmGrant, onClose, }` | `ArrowFunctionExpression` · `NullLiteral` · `ObjectExpression` · `JSXElement` | [H01197 todayVietnamIso](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L17)<br>[H01198 maxGrantStartDateIso](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L27)<br>[H01786 resolveAccessSummary](../../frontend/src/components/subscription/subscription-helpers.js#L230)<br>[H01199 computeGrantExpiryDate](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L44)<br>[H01782 formatDateVi](../../frontend/src/components/subscription/subscription-helpers.js#L159)<br>[H01779 extractPlanFeatures](../../frontend/src/components/subscription/subscription-helpers.js#L119)<br>[H01165 handleSelectHost](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L227)<br>[H01209 initialsOf](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L339)<br>[H01167 handlePlanChange](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L253)<br>[H01780 formatVndPrice](../../frontend/src/components/subscription/subscription-helpers.js#L133)<br>[H01200 formatGrantDateIso](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L59) | — | `!searchOpen` · `active` · `Array.isArray(rows)` · `!selectedHost?.id` · `isTargetFree` · `expectedExpiryDate` · `!currentAccess &#124;&#124; !selectedPlan` · `busy` … |
| [H01159 todayIso](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L59) | — | — | `CallExpression` | — | — | — |
| [H01160 maxStartIso](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L62) | — | — | `CallExpression` | — | — | — |
| [H01161 activePlans](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L65) | — | — | `CallExpression` | — | — | — |
| [H01162 initialHostObj](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L69) | — | — | `LogicalExpression` | — | — | — |
| [H01163 onPointerDown](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L119) | — | `event` | — | — | — | `!comboboxRef.current?.contains(event.target)` |
| [H01164 featureDelta](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L212) | — | — | `NullLiteral` · `ObjectExpression` | — | — | `!currentAccess &#124;&#124; !selectedPlan` |
| [H01165 handleSelectHost](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L227) | [H01158 AssignPlanDrawer](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L48) · [E01223](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L385) | `host` | — | — | — | — |
| [H01166 handleClearHost](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L238) | [E01222](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L352) | — | — | — | — | `busy` |
| [H01167 handlePlanChange](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L253) | [H01158 AssignPlanDrawer](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L48) · [E01224](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L468) | `nextId` | — | — | — | `matched` · `matched.type === 'FREE'` |
| [H01168 handleSubmit](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L268) | [E01219](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L313) | `e` | — | — | — | `!canSubmit` · `isTargetFree` |

## [frontend/src/components/admin-plans/CreatePlanShortcutCard.jsx](../../frontend/src/components/admin-plans/CreatePlanShortcutCard.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01169 CreatePlanShortcutCard](../../frontend/src/components/admin-plans/CreatePlanShortcutCard.jsx#L15) | — | `{ onCreate, disabled }` | `JSXElement` | — | — | — |

## [frontend/src/components/admin-plans/HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01170 HostPlanCell](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L44) | — | `{ access }` | `JSXElement` | — | — | `type === 'LEGACY'` · `type === 'PAID'` |
| [H01171 HostRowActionMenu](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L96) | — | `{ host, busy, isOpen, placement, onToggle, onClose, onRevoke }` | `ArrowFunctionExpression` · `NullLiteral` · `JSXElement` | — | — | `!isOpen` · `!canRevoke` · `placement` |
| [H01172 handlePointer](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L110) | — | `event` | — | — | — | `!menuRef.current?.contains(event.target)` |
| [H01173 handleKey](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L118) | — | `event` | — | — | — | `event.key === 'Escape'` |
| [H01174 HostSubscriptionTableSkeleton](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L175) | — | — | `JSXElement` | — | — | — |
| [H01175 HostSubscriptionTable](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L221) | — | `{ rows = [], plans = [], loading = false, error = …, busy = false, onRetry, onGrantHost, onRevokeHost, }` | `JSXElement` | [H01204 buildHostPlanFilterOptions](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L157)<br>[H01205 filterHostRows](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L198)<br>[H01206 resolveCompactHostStatus](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L228)<br>[H01207 formatHostValidity](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L285)<br>[H01209 initialsOf](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L339)<br>[H02937 paginationRange](../../frontend/src/services/pagination.js#L13) | — | `filterOptions.some(opt => opt.value === planFilter)` · `filtered.length` · `loading && rows.length === 0` · `error && rows.length === 0` · `rows.length === 0` · `filtered.length === 0` · `validity.expired` · `visible.length === 1` … |
| [H01176 filterOptions](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L244) | — | — | `CallExpression` | — | — | — |
| [H01177 filtered](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L256) | — | — | `CallExpression` | — | — | — |
| [H01178 resetFilters](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L274) | [E01234](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L345) · [E01236](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L388) | — | — | — | — | — |

## [frontend/src/components/admin-plans/PlanDescriptionAssist.jsx](../../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01179 PlanDescriptionAssist](../../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx#L22) | — | `{ facts, validationMessage, hasDescription, disabled, onApply, }` | `JSXElement` | — | — | `busy` |
| [H01180 generate](../../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx#L49) | [E01245](../../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx#L90) | — | — | [H02659 request](../../frontend/src/services/auth.js#L60) | — | `disabled &#124;&#124; pending.current` · `validationMessage` · `pending.current !== controller` · `typeof result?.description === 'string'` · `!description &#124;&#124; description.length > 1000` · `pending.current === controller` · `cause` |

## [frontend/src/components/admin-plans/PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01181 createInitialDraft](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L65) | [H01183 PlanFormDialog](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L122) | `initialPlan` | `ObjectExpression` | — | — | `!initialPlan` · `Array.isArray(initialPlan.features)` |
| [H01182 serializeDraft](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L101) | [H01183 PlanFormDialog](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L122) | `d` | `CallExpression` | — | — | — |
| [H01183 PlanFormDialog](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L122) | — | `{ initialPlan, busy, serverError, onSave, onClose, }` | `JSXElement` | [H01181 createInitialDraft](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L65)<br>[H01182 serializeDraft](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L101)<br>[H01202 validatePlanForm](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L92)<br>[H01780 formatVndPrice](../../frontend/src/components/subscription/subscription-helpers.js#L133)<br>[H01186 updateField](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L183)<br>[H01187 updateLimit](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L193)<br>[H01188 toggleFeature](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L210) | — | `isLockedFree` · `isEditing` · `draft.price !== '' && Number.isFinite(Number(draft.price))` · `draft.durationDays` · `confirmDiscard` · `busy` · `submitted && errors.price` · `draft.features.length === ADVANCED_FEATURE_KEYS.length` … |
| [H01184 errors](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L143) | — | — | `CallExpression` | — | — | — |
| [H01185 requestClose](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L167) | [E01248](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L282) · [E01251](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L310) | — | — | — | — | `busy` · `isDirty && !confirmDiscard` |
| [H01186 updateField](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L183) | [H01183 PlanFormDialog](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L122)<br>[H01187 updateLimit](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L193) · [E01253](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L374) · [E01254](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L392) · [E01255](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L414) · [E01256](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L438) · [E01257](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L451) · [E01261](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L659) | `field, value` | — | — | — | — |
| [H01187 updateLimit](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L193) | [H01183 PlanFormDialog](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L122) · [E01258](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L485) | `field, rawValue` | — | [H01186 updateField](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L183) | — | `rawValue === ''` · `Number.isNaN(parsed)` |
| [H01188 toggleFeature](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L210) | [H01183 PlanFormDialog](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L122) · [E01260](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L620) | `key` | — | — | — | `isLockedFree &#124;&#124; busy` · `prev.features.includes(key)` |
| [H01189 toggleAllAdvancedFeatures](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L225) | [E01259](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L568) | — | — | — | — | `isLockedFree &#124;&#124; busy` · `prev.features.length === ADVANCED_FEATURE_KEYS.length` |
| [H01190 handleSubmit](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L241) | [E01252](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L333) | `e` | — | — | — | `busy` · `Object.keys(errors).length > 0` · `isLockedFree` · `draft.maxProperties === ''` · `draft.maxRooms === ''` · `draft.maxImages === ''` |

## [frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx](../../frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01191 PlanModeIcon](../../frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx#L29) | — | `{ type }` | `JSXElement` | — | — | `type === 'LEGACY'` · `type === 'PAID'` |
| [H01192 RevokeSubscriptionDialog](../../frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx#L41) | — | `{ host, busy, serverError, onConfirm, onClose, }` | `NullLiteral` · `JSXElement` | [H01207 formatHostValidity](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L285)<br>[H01209 initialsOf](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L339) | — | `!host` · `isLegacy` · `busy` |

## [frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01193 SubscriptionHistoryTable](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L25) | — | `{ rows = [], hosts = [] }` | `Identifier` · `JSXElement` | [H01208 filterHistoryRows](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L319)<br>[H01201 resolveHistoryStatus](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L71)<br>[H01782 formatDateVi](../../frontend/src/components/subscription/subscription-helpers.js#L159)<br>[H01780 formatVndPrice](../../frontend/src/components/subscription/subscription-helpers.js#L133) | — | `visible.length === 0` · `hasFilters` · `item.expiresAt` · `host?.email` · `item.planType === 'FREE'` · `item.planType === 'LEGACY'` · `item.grantedBy != null` · `isLongNote && !isExpanded` … |
| [H01194 hostLookup](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L37) | — | — | `Identifier` | — | — | — |
| [H01195 filtered](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L45) | — | — | `CallExpression` | — | — | — |
| [H01196 resetFilters](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L60) | [E01268](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L114) · [E01269](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L137) | — | — | — | — | — |

## [frontend/src/components/admin-plans/admin-plan-helpers.js](../../frontend/src/components/admin-plans/admin-plan-helpers.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01197 todayVietnamIso](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L17) | [H01158 AssignPlanDrawer](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L48)<br>[H01198 maxGrantStartDateIso](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L27) | `now = new Date()` | `CallExpression` | — | — | — |
| [H01198 maxGrantStartDateIso](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L27) | [H01158 AssignPlanDrawer](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L48) | `now = new Date()` | `TemplateLiteral` · `CallExpression` | [H01197 todayVietnamIso](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L17) | — | `target.getUTCMonth() !== m - 1` |
| [H01199 computeGrantExpiryDate](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L44) | [H01158 AssignPlanDrawer](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L48) | `startsOn, durationDays, planType` | `NullLiteral` · `NewExpression` | — | — | `!startsOn &#124;&#124; planType === 'FREE'` · `!Number.isInteger(days) &#124;&#124; days < 1 &#124;&#124; days > 3650` · `!Number.isFinite(startMs)` |
| [H01200 formatGrantDateIso](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L59) | [H01158 AssignPlanDrawer](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L48) | `startsOn` | `NullLiteral` · `CallExpression` | [H01782 formatDateVi](../../frontend/src/components/subscription/subscription-helpers.js#L159) | — | `!startsOn` |
| [H01201 resolveHistoryStatus](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L71) | [H01193 SubscriptionHistoryTable](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L25)<br>[H01208 filterHistoryRows](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L319) | `row, nowMs = Date.now()` | `ObjectExpression` | — | — | `!row` · `row.revokedAt` · `row.supersededAt && Date.parse(row.supersededAt) <= nowMs` · `row.startsAt && Date.parse(row.startsAt) > nowMs` · `row.expiresAt && Date.parse(row.expiresAt) <= nowMs` |
| [H01202 validatePlanForm](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L92) | [H01183 PlanFormDialog](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L122) | `draft` | `Identifier` | — | — | `!name` · `name.length > 100` · `!isLockedFree` · `!rawPrice &#124;&#124; !Number.isFinite(priceNum) &#124;&#124; !Number.isInteger(priceNum) &#124;&#124; priceNum < 1` · `priceNum > …` · `!rawDays &#124;&#124; !Number.isInteger(daysNum) &#124;&#124; daysNum < 1 &#124;&#124; daysNum > 3650` · `desc.length > 1000` · `val !== null && val !== '' && val !== undefined` … |
| [H01203 normalizeText](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L142) | [H01204 buildHostPlanFilterOptions](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L157)<br>[H01205 filterHostRows](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L198)<br>[H01208 filterHistoryRows](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L319) | `value` | `CallExpression` | — | — | — |
| [H01204 buildHostPlanFilterOptions](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L157) | [H01175 HostSubscriptionTable](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L221) | `rows = [], plans = []` | `Identifier` | [H01203 normalizeText](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L142) | — | `plan && plan.type !== 'FREE' && plan.code !== 'FREE_DEFAULT' && plan.id != null` · `access?.type === 'PAID'` · `access.planId != null` · `!paidPlans.has(key)` · `access.name` · `paidPlans.size >= 2` |
| [H01205 filterHostRows](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L198) | [H01175 HostSubscriptionTable](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L221) | `rows = [], { query = …, typeFilter = … } = {}` | `CallExpression` · `BooleanLiteral` | [H01203 normalizeText](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L142) | — | `typeFilter && typeFilter !== 'ALL'` · `typeFilter === 'PAID' &#124;&#124; typeFilter === 'LEGACY' &#124;&#124; typeFilter === 'FREE'` · `accessType !== typeFilter` · `typeFilter.startsWith('TYPE:')` · `accessType !== typeFilter.slice(5)` · `typeFilter.startsWith('PLAN:')` · `accessType !== 'PAID' &#124;&#124; String(access.planId) !== typeFilter.slice(5)` · `typeFilter.startsWith('NAME:')` … |
| [H01206 resolveCompactHostStatus](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L228) | [H01175 HostSubscriptionTable](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L221) | `access, nowMs = Date.now()` | `ObjectExpression` · `ConditionalExpression` | — | — | `!access` · `access.expiresAt` · `access.type === 'LEGACY'` · `expired` · `access.type === 'PAID'` · `access.type === 'ADMIN'` |
| [H01207 formatHostValidity](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L285) | [H01175 HostSubscriptionTable](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L221)<br>[H01192 RevokeSubscriptionDialog](../../frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx#L41) | `access, nowMs = Date.now()` | `ObjectExpression` | [H01782 formatDateVi](../../frontend/src/components/subscription/subscription-helpers.js#L159) | — | `access?.expiresAt` · `!hasValidExpiry` · `startsText` · `!expired` |
| [H01208 filterHistoryRows](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L319) | [H01193 SubscriptionHistoryTable](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L25) | `rows = [], hostLookup = new Map(), { query = …, statusFilter = … } = {}, nowMs = Date.now()` | `CallExpression` · `BooleanLiteral` | [H01203 normalizeText](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L142)<br>[H01201 resolveHistoryStatus](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L71) | — | `statusFilter !== 'ALL' && status.key !== statusFilter` · `!q` |
| [H01209 initialsOf](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L339) | [H01158 AssignPlanDrawer](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L48)<br>[H01175 HostSubscriptionTable](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L221)<br>[H01192 RevokeSubscriptionDialog](../../frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx#L41) | `name, email` | `CallExpression` | — | — | `parts.length` |

## [frontend/src/components/subscription/FeatureUpgradeGate.jsx](../../frontend/src/components/subscription/FeatureUpgradeGate.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01735 resolveIcon](../../frontend/src/components/subscription/FeatureUpgradeGate.jsx#L63) | [H01739 FeatureUpgradeGate](../../frontend/src/components/subscription/FeatureUpgradeGate.jsx#L176) | `name` | `LogicalExpression` | — | — | — |
| [H01736 FeatureGateIllustration](../../frontend/src/components/subscription/FeatureUpgradeGate.jsx#L71) | — | `{ FeatureIcon }` | `JSXElement` | — | — | — |
| [H01737 FeatureGateSkeleton](../../frontend/src/components/subscription/FeatureUpgradeGate.jsx#L119) | — | — | `JSXElement` | — | — | — |
| [H01738 FeatureGateError](../../frontend/src/components/subscription/FeatureUpgradeGate.jsx#L146) | — | `{ error, onRetry }` | `JSXElement` | — | — | — |
| [H01739 FeatureUpgradeGate](../../frontend/src/components/subscription/FeatureUpgradeGate.jsx#L176) | — | `{ featureKey, screenKey, title, description, iconName, benefits = [], currentAccess = null, upgradeTo = null, supportTo = HOST_SUPPORT_ROUTE, }` | `JSXElement` | [H01735 resolveIcon](../../frontend/src/components/subscription/FeatureUpgradeGate.jsx#L63)<br>[H01767 formatCurrentAccessBadge](../../frontend/src/components/subscription/feature-gate-config.js#L261)<br>[H01766 buildUpgradePlanUrl](../../frontend/src/components/subscription/feature-gate-config.js#L243) | — | `planBadge.expired` |

## [frontend/src/components/subscription/HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01740 storageKeyFor](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L31) | [H01741 readStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L43)<br>[H01742 writeStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L67)<br>[H01743 clearStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L85) | `userId` | `ConditionalExpression` | — | — | `userId` |
| [H01741 readStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L43) | [H01744 useHostPlanCheckout](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L105) | `userId` | `NullLiteral` · `ObjectExpression` | [H01740 storageKeyFor](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L31) | — | `!key &#124;&#124; typeof sessionStorage === 'undefined'` · `!raw` · `parsed && /^\d{1,15}$/.test(String(parsed.orderCode &#124;&#124; ''))` · `catch` |
| [H01742 writeStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L67) | [H01744 useHostPlanCheckout](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L105)<br>[H01745 readOrder](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L195) | `userId, orderCode, planId` | — | [H01740 storageKeyFor](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L31) | — | `!key &#124;&#124; typeof sessionStorage === 'undefined'` · `catch` |
| [H01743 clearStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L85) | [H01744 useHostPlanCheckout](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L105)<br>[H01745 readOrder](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L195) | `userId` | — | [H01740 storageKeyFor](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L31) | — | `!key &#124;&#124; typeof sessionStorage === 'undefined'` · `catch` |
| [H01744 useHostPlanCheckout](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L105) | [H00621 HostPlanPage](../../frontend/src/components/HostPlans.jsx#L229) | `eligible, reload, userId = null, onOrderConfirmed = null` | `ArrowFunctionExpression` · `Identifier` · `ObjectExpression` | [H01741 readStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L43)<br>[H02659 request](../../frontend/src/services/auth.js#L60)<br>[H01745 readOrder](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L195)<br>[H03064 subscribeRealtime](../../frontend/src/services/realtime.js#L69)<br>[H01770 isOrderPendingAndValid](../../frontend/src/components/subscription/payment-helpers.js#L40)<br>[H01742 writeStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L67)<br>[H01772 matchesPlanOrder](../../frontend/src/components/subscription/payment-helpers.js#L66)<br>[H01743 clearStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L85)<br>[H01746 clearUrlCheckoutParams](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L240)<br>[H01747 confirmAndPay](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L267) | — | `/^\d{1,15}$/.test(urlOrderCodeRaw)` · `!eligible` · `!eligible &#124;&#124; !urlCode &#124;&#124; !returnedFromPayOs &#124;&#124; autoOpenedReturnRef.current` · `!eligible &#124;&#124; !activeCode` · `!event.resource_id&#124;&#124;String(event.resource_id)===String(activeCode)` · `eligible && activeCode && String(order?.orderCode) === String(activeCode)` · `creatingRef.current &#124;&#124; !enabled &#124;&#124; !eligible &#124;&#124; !plan` · `controller.signal.aborted` … |
| [H01745 readOrder](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L195) | [H01744 useHostPlanCheckout](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L105) | — | — | [H02659 request](../../frontend/src/services/auth.js#L60)<br>[H01742 writeStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L67)<br>[H01743 clearStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L85) | — | `reading&#124;&#124;controller.signal.aborted` · `controller.signal.aborted &#124;&#124; activeCodeRef.current !== polledCode` · `result.status === 'OPEN'` · `result.status === 'PAID' && lastReloadedPaidRef.current !== result.orderCode` · `cause.status === 404` · `cause` |
| [H01746 clearUrlCheckoutParams](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L240) | [H01744 useHostPlanCheckout](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L105) | — | `Identifier` | — | — | — |
| [H01747 confirmAndPay](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L267) | [H01744 useHostPlanCheckout](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L105) | `plan` | `Identifier` | — | — | `creatingRef.current &#124;&#124; !enabled &#124;&#124; !eligible &#124;&#124; !plan` · `controller.signal.aborted` · `created.status === 'OPEN'` · `!controller.signal.aborted` · `cause` |
| [H01748 openForPlan](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L315) | — | `plan` | — | — | — | `!enabled &#124;&#124; !eligible &#124;&#124; !plan` · `hasValidPending` · `matchesPlanOrder(currentOrder, plan, storedPending?.planId)` · `currentOrder && currentOrder.status !== 'OPEN'` |
| [H01749 resumePending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L361) | — | `matchingPlan = null` | — | — | — | `matchingPlan` |
| [H01750 checkStatusNow](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L378) | — | — | — | — | — | `!eligible &#124;&#124; !code &#124;&#124; manualCheckRef.current` · `now - lastManualCheckAtRef.current < MANUAL_CHECK_COOLDOWN_MS` · `activeCodeRef.current !== code` · `fresh.status === 'OPEN'` · `fresh.status === 'PAID' && lastReloadedPaidRef.current !== fresh.orderCode` · `activeCodeRef.current === code` · `cause` |
| [H01751 retryNewOrder](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L424) | — | `plan` | — | — | — | `!plan` |
| [H01752 closeModal](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L442) | — | — | — | — | — | `creatingRef.current` · `!isOrderPendingAndValid(currentOrder)` |
| [H01753 finishSuccess](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L461) | — | — | — | — | — | — |
| [H01754 dismiss](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L480) | — | — | — | — | — | — |
| [H01755 isPlanPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L501) | — | `plan` | `LogicalExpression` | — | — | — |
| [H01756 HostPlanCheckout](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L539) | — | `{ order, checking, modalOpen, canResumeFromPlanCard, onResume, onDismiss, }` | `NullLiteral` · `JSXElement` | [H01770 isOrderPendingAndValid](../../frontend/src/components/subscription/payment-helpers.js#L40)<br>[H01780 formatVndPrice](../../frontend/src/components/subscription/subscription-helpers.js#L133) | — | `modalOpen` · `!order && !checking` · `checking && !order` · `isOrderPendingAndValid(order)` · `canResumeFromPlanCard` · `isPaid` · `isWarning` |

## [frontend/src/components/subscription/PlanFeatureList.jsx](../../frontend/src/components/subscription/PlanFeatureList.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01759 PlanFeatureList](../../frontend/src/components/subscription/PlanFeatureList.jsx#L21) | — | `{ enabledFeatures = [] }` | `JSXElement` | — | — | `included` |

## [frontend/src/components/subscription/SubscriptionPlanCard.jsx](../../frontend/src/components/subscription/SubscriptionPlanCard.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01762 SubscriptionPlanCard](../../frontend/src/components/subscription/SubscriptionPlanCard.jsx#L44) | — | `{ plan, current, onBuy, loadingPlanId, hasPendingOrder = false, highlightedFeatureLabel = null, }` | `JSXElement` | [H01778 isFreePlan](../../frontend/src/components/subscription/subscription-helpers.js#L108)<br>[H01779 extractPlanFeatures](../../frontend/src/components/subscription/subscription-helpers.js#L119)<br>[H01784 buildPlanQuotas](../../frontend/src/components/subscription/subscription-helpers.js#L188)<br>[H01780 formatVndPrice](../../frontend/src/components/subscription/subscription-helpers.js#L133)<br>[H01781 formatPlanCycle](../../frontend/src/components/subscription/subscription-helpers.js#L145) | — | `current` · `free` · `!plan.active` · `highlightedFeatureLabel` · `plan.active` · `item.unlimited` · `current && !free` · `onBuy && plan.active && !free` … |

## [frontend/src/components/subscription/SubscriptionSkeleton.jsx](../../frontend/src/components/subscription/SubscriptionSkeleton.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01763 SubscriptionSkeleton](../../frontend/src/components/subscription/SubscriptionSkeleton.jsx#L12) | — | — | `JSXElement` | — | — | — |

## [frontend/src/components/subscription/UpgradeConsultationCard.jsx](../../frontend/src/components/subscription/UpgradeConsultationCard.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01764 UpgradeConsultationCard](../../frontend/src/components/subscription/UpgradeConsultationCard.jsx#L35) | — | `{ activeFeatures = [] }` | `JSXElement` | — | — | — |

## [frontend/src/components/subscription/feature-gate-config.js](../../frontend/src/components/subscription/feature-gate-config.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01765 resolveFeatureGateConfig](../../frontend/src/components/subscription/feature-gate-config.js#L196) | [H00619 HostFeatureGate](../../frontend/src/components/HostPlans.jsx#L185)<br>[H00621 HostPlanPage](../../frontend/src/components/HostPlans.jsx#L229) | `{ path = …, feature = null } = {}` | `MemberExpression` · `ObjectExpression` | — | — | `biểu thức tại dòng 185` · `normalized === '/host/utilities/water' &#124;&#124; normalized.startsWith('/host/utilities/water/')` · `normalized === '/host/utilities' &#124;&#124; normalized.startsWith('/host/utilities/')` · `normalized === '/host/billing/accounts' &#124;&#124; normalized.startsWith('/host/billing/accounts/')` · `normalized === '/host/billing' &#124;&#124; normalized.startsWith('/host/billing/')` · `normalized === '/host/room-sheet' &#124;&#124; normalized.startsWith('/host/room-sheet/')` · `feature` · `fallbackKey && FEATURE_GATE_CONFIGS[fallbackKey]` … |
| [H01766 buildUpgradePlanUrl](../../frontend/src/components/subscription/feature-gate-config.js#L243) | [H01739 FeatureUpgradeGate](../../frontend/src/components/subscription/FeatureUpgradeGate.jsx#L176) | `featureKey, screenKey = null` | `ConditionalExpression` | — | — | `featureKey && Object.hasOwn(SUBSCRIPTION_FEATURE_META, featureKey)` · `screenKey && Object.hasOwn(FEATURE_GATE_CONFIGS, screenKey)` · `query` |
| [H01767 formatCurrentAccessBadge](../../frontend/src/components/subscription/feature-gate-config.js#L261) | [H01739 FeatureUpgradeGate](../../frontend/src/components/subscription/FeatureUpgradeGate.jsx#L176) | `access, nowMs = Date.now()` | `NullLiteral` · `ObjectExpression` | [H01786 resolveAccessSummary](../../frontend/src/components/subscription/subscription-helpers.js#L230) | — | `!access &#124;&#124; typeof access !== 'object'` · `!summary` · `typeof access.name === 'string' && access.name.trim()` · `summary.kind === 'LEGACY'` · `summary.expired` · `summary.kind === 'PAID'` · `summary.kind === 'ADMIN'` |
| [H01768 findPlansSupportingFeature](../../frontend/src/components/subscription/feature-gate-config.js#L313) | [H00621 HostPlanPage](../../frontend/src/components/HostPlans.jsx#L229) | `plans = [], featureKey` | `ArrayExpression` · `CallExpression` | [H01778 isFreePlan](../../frontend/src/components/subscription/subscription-helpers.js#L108)<br>[H01779 extractPlanFeatures](../../frontend/src/components/subscription/subscription-helpers.js#L119) | — | `!Array.isArray(plans) &#124;&#124; !featureKey &#124;&#124; !Object.hasOwn(SUBSCRIPTION_FEATURE_META, featureKey)` |

## [frontend/src/components/subscription/subscription-helpers.js](../../frontend/src/components/subscription/subscription-helpers.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01776 hostFeatureForPath](../../frontend/src/components/subscription/subscription-helpers.js#L79) | [H00620 HostPlanRouteGate](../../frontend/src/components/HostPlans.jsx#L211)<br>[H01370 isFeatureLocked](../../frontend/src/components/layout/HostSidebar.jsx#L37) | `path` | `Identifier` · `OptionalMemberExpression` | — | — | `path === '/host/billing/settings' &#124;&#124; path === '/host/billing/settings/'` |
| [H01777 hasHostPlanFeature](../../frontend/src/components/subscription/subscription-helpers.js#L90) | [H00617 has](../../frontend/src/components/HostPlans.jsx#L164) | `access, feature, nowMs = Date.now()` | `BooleanLiteral` · `LogicalExpression` | — | — | `!access?.features?.includes(feature)` |
| [H01778 isFreePlan](../../frontend/src/components/subscription/subscription-helpers.js#L108) | [H00621 HostPlanPage](../../frontend/src/components/HostPlans.jsx#L229)<br>[H01157 AdminPlanCatalogCard](../../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx#L42)<br>[H01762 SubscriptionPlanCard](../../frontend/src/components/subscription/SubscriptionPlanCard.jsx#L44)<br>[H01768 findPlansSupportingFeature](../../frontend/src/components/subscription/feature-gate-config.js#L313)<br>[H01781 formatPlanCycle](../../frontend/src/components/subscription/subscription-helpers.js#L145)<br>[H01787 shouldShowConsultationCard](../../frontend/src/components/subscription/subscription-helpers.js#L316) | `plan` | `BooleanLiteral` · `LogicalExpression` | — | — | `!plan` |
| [H01779 extractPlanFeatures](../../frontend/src/components/subscription/subscription-helpers.js#L119) | [H01157 AdminPlanCatalogCard](../../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx#L42)<br>[H01158 AssignPlanDrawer](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L48)<br>[H01760 PlanPaymentModal](../../frontend/src/components/subscription/PlanPaymentModal.jsx#L59)<br>[H01762 SubscriptionPlanCard](../../frontend/src/components/subscription/SubscriptionPlanCard.jsx#L44)<br>[H01768 findPlansSupportingFeature](../../frontend/src/components/subscription/feature-gate-config.js#L313)<br>[H02089 openEditModal](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L130)<br>[H02093 handleConfirmToggle](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L204) | `plan` | `ArrayExpression` · `CallExpression` | — | — | `!plan` |
| [H01780 formatVndPrice](../../frontend/src/components/subscription/subscription-helpers.js#L133) | [H00621 HostPlanPage](../../frontend/src/components/HostPlans.jsx#L229)<br>[H01157 AdminPlanCatalogCard](../../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx#L42)<br>[H01158 AssignPlanDrawer](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L48)<br>[H01183 PlanFormDialog](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L122)<br>[H01193 SubscriptionHistoryTable](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L25)<br>[H01756 HostPlanCheckout](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L539)<br>[H01757 PlanBankTransfer](../../frontend/src/components/subscription/PlanBankTransfer.jsx#L23)<br>[H01760 PlanPaymentModal](../../frontend/src/components/subscription/PlanPaymentModal.jsx#L59)<br>[H01762 SubscriptionPlanCard](../../frontend/src/components/subscription/SubscriptionPlanCard.jsx#L44) | `value` | `StringLiteral` · `CallExpression` | — | — | `!Number.isFinite(numeric)` |
| [H01781 formatPlanCycle](../../frontend/src/components/subscription/subscription-helpers.js#L145) | [H01157 AdminPlanCatalogCard](../../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx#L42)<br>[H01762 SubscriptionPlanCard](../../frontend/src/components/subscription/SubscriptionPlanCard.jsx#L44) | `plan` | `StringLiteral` · `TemplateLiteral` | [H01778 isFreePlan](../../frontend/src/components/subscription/subscription-helpers.js#L108) | — | `!plan &#124;&#124; isFreePlan(plan) &#124;&#124; !plan.durationDays` |
| [H01782 formatDateVi](../../frontend/src/components/subscription/subscription-helpers.js#L159) | [H01158 AssignPlanDrawer](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L48)<br>[H01193 SubscriptionHistoryTable](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L25)<br>[H01200 formatGrantDateIso](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L59)<br>[H01207 formatHostValidity](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L285)<br>[H01760 PlanPaymentModal](../../frontend/src/components/subscription/PlanPaymentModal.jsx#L59)<br>[H01774 formatTimeVi](../../frontend/src/components/subscription/payment-helpers.js#L116)<br>[H01786 resolveAccessSummary](../../frontend/src/components/subscription/subscription-helpers.js#L230) | `isoString` | `NullLiteral` · `CallExpression` | — | — | `!isoString` · `!Number.isFinite(parsed)` |
| [H01783 remainingHostQuota](../../frontend/src/components/subscription/subscription-helpers.js#L175) | [H00616 remaining](../../frontend/src/components/HostPlans.jsx#L159) | `access, resource` | `NullLiteral` · `CallExpression` | — | — | `resource === 'properties'` · `limit == null &#124;&#124; !Number.isSafeInteger(used) &#124;&#124; used < 0` |
| [H01784 buildPlanQuotas](../../frontend/src/components/subscription/subscription-helpers.js#L188) | [H01157 AdminPlanCatalogCard](../../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx#L42)<br>[H01762 SubscriptionPlanCard](../../frontend/src/components/subscription/SubscriptionPlanCard.jsx#L44) | `source` | `ArrayExpression` | — | — | `!source` · `source.maxProperties == null` · `source.maxRooms == null` · `source.maxImages == null` |
| [H01785 isPlanCurrentForAccess](../../frontend/src/components/subscription/subscription-helpers.js#L217) | [H00621 HostPlanPage](../../frontend/src/components/HostPlans.jsx#L229) | `plan, access` | `BooleanLiteral` | — | — | `!plan &#124;&#124; !access` · `access.planId != null && plan.id === access.planId` · `plan.code === 'FREE_DEFAULT' && access.type === 'FREE'` |
| [H01786 resolveAccessSummary](../../frontend/src/components/subscription/subscription-helpers.js#L230) | [H01158 AssignPlanDrawer](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L48)<br>[H01767 formatCurrentAccessBadge](../../frontend/src/components/subscription/feature-gate-config.js#L261) | `access, nowMs = Date.now()` | `NullLiteral` · `ObjectExpression` | [H01782 formatDateVi](../../frontend/src/components/subscription/subscription-helpers.js#L159) | — | `!access` · `access.expiresAt` · `hasExpiry && !expired` · `hasExpiry` · `access.startsAt` · `Array.isArray(access.features)` · `access.type === 'LEGACY'` · `expired` … |
| [H01787 shouldShowConsultationCard](../../frontend/src/components/subscription/subscription-helpers.js#L316) | [H00621 HostPlanPage](../../frontend/src/components/HostPlans.jsx#L229) | `visiblePlans = []` | `LogicalExpression` | [H01778 isFreePlan](../../frontend/src/components/subscription/subscription-helpers.js#L108) | — | — |

## [frontend/src/pages/admin/AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02071 date](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L36) | [H02077 ActivityList](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L80)<br>[H02078 AccountTable](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L88)<br>[H02081 AdminDashboardPage](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L170) | `value` | `ConditionalExpression` | — | — | `value&&!Number.isNaN(Date.parse(value))` |
| [H02072 count](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L44) | [H02081 AdminDashboardPage](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L170) | `value` | `ConditionalExpression` | — | — | `value==null` |
| [H02073 Status](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L50) | — | `{value}` | `JSXElement` | — | — | — |
| [H02074 LoadState](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L56) | — | `{state,retry,empty=…,children}` | `JSXElement` · `Identifier` | — | — | `state.loading` · `state.error` · `!state.data?.content?.length` |
| [H02075 PanelTitle](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L66) | — | `{icon:Icon,title,subtitle,to,link=…}` | `JSXElement` | — | — | — |
| [H02076 AssignmentTable](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L73) | — | `{rows,compact=false}` | `JSXElement` | — | — | `compact` · `row.assignedStaffId` |
| [H02077 ActivityList](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L80) | — | `{rows}` | `JSXElement` | [H02071 date](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L36) | — | `row.action==='REJECTED'` · `row.action==='APPROVED'` |
| [H02078 AccountTable](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L88) | — | `{rows, currentUserId, onStatusChange}` | `JSXElement` | [H02071 date](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L36) | — | `item.status === 'ACTIVE'` · `nextStatus === 'INACTIVE'` · `item.userId === currentUserId` |
| [H02079 AccountStatusDialog](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L125) | — | `{change, error, busy, onCancel, onConfirm}` | `JSXElement` | — | — | `deactivating` · `busy` |
| [H02080 containFocus](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L135) | [E02613](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L144) | `event` | — | — | — | `event.key !== 'Tab'` · `document.activeElement !== (event.shiftKey ? first : last)` · `event.shiftKey` |
| [H02081 AdminDashboardPage](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L170) | — | — | `ArrowFunctionExpression` · `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H00700 useToast](../../frontend/src/components/PortalUI.jsx#L45)<br>[H02601 getAdminDashboardView](../../frontend/src/routing/admin-navigation.js#L27)<br>[H01853 useCommunityLive](../../frontend/src/components/useCommunityLive.js#L16)<br>[H02701 beginCommunityLoad](../../frontend/src/services/community-load.js#L31)<br>[H02636 adminApi.dashboard](../../frontend/src/services/admin.js#L49)<br>[H02702 failCommunityLoad](../../frontend/src/services/community-load.js#L41)<br>[H02637 adminApi.list](../../frontend/src/services/admin.js#L59)<br>[H02071 date](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L36)<br>[H02072 count](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L44)<br>[H02082 change](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L201) | — | `['overview','activity'].includes(view)` · `!controller.signal.aborted` · `[401,403,404].includes(error.status)` · `view==='overview'&#124;&#124;view==='create-staff'` · `data` · `overview.loading` · `view==='create-staff'` · `view==='overview'` … |
| [H02082 change](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L201) | [H02081 AdminDashboardPage](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L170) · [E02627](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L267) · [E02628](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L267) · [E02629](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L267) · [E02631](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L271) · [E02632](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L271) | `key, value` | — | — | — | `value===''&#124;&#124;value==='ALL'&#124;&#124;value===false` · `key!=='page'` |
| [H02083 openStatusChange](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L208) | [E02630](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L269) | `change` | — | — | — | — |
| [H02084 saveAccountStatus](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L220) | [E02634](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L274) | — | `Identifier` · `ObjectExpression` | [H02638 adminApi.changeAccountStatus](../../frontend/src/services/admin.js#L68) | — | `!statusChange &#124;&#124; savingStatus` · `!current.data &#124;&#124; current.data !== list.data` · `row.userId === updated.userId` · `updated.status === 'ACTIVE'` · `error` |
| [H02085 refresh](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L245) | [E02617](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L248) | — | `CallExpression` | — | — | — |

## [frontend/src/pages/admin/AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02086 AdminHostPlansPage](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L44) | — | — | `JSXElement` | [H00608 planApi.list](../../frontend/src/components/HostPlans.jsx#L60)<br>[H00606 planApi.overview](../../frontend/src/components/HostPlans.jsx#L56)<br>[H02087 loadData](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L90)<br>[H01933 useRealtime](../../frontend/src/hooks/useRealtime.js#L19)<br>[H02090 openGrantDrawer](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L141) | — | `manual && inFlightRef.current` · `manual` · `Array.isArray(rows)` · `!inFlightRef.current` · `overview` · `loaded` · `refreshing` · `tab === 'hosts'` … |
| [H02087 loadData](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L90) | [H02086 AdminHostPlansPage](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L44)<br>[H02091 handleSavePlan](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L155)<br>[H02092 handleConfirmGrant](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L180)<br>[H02093 handleConfirmToggle](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L204)<br>[H02094 handleConfirmRevoke](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L238) · [E02638](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L320) · [E02640](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L406) · [E02641](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L426) | `{ manual = false } = {}` | — | — | — | `manual && inFlightRef.current` · `manual` · `Array.isArray(rows)` · `e` |
| [H02088 openCreateModal](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L119) | [E02635](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L274) · [E02646](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L460) | — | — | — | — | — |
| [H02089 openEditModal](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L130) | [E02644](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L455) | `plan` | — | [H01779 extractPlanFeatures](../../frontend/src/components/subscription/subscription-helpers.js#L119) | — | — |
| [H02090 openGrantDrawer](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L141) | [H02086 AdminHostPlansPage](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L44) · [E02636](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L284) · [E02642](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L427) | `hostId = …` | — | — | — | — |
| [H02091 handleSavePlan](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L155) | [E02647](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L477) | `planId, payload` | — | [H00609 planApi.save](../../frontend/src/components/HostPlans.jsx#L67)<br>[H02087 loadData](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L90) | — | `busy` · `e` |
| [H02092 handleConfirmGrant](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L180) | [E02649](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L490) | `host, payload` | — | [H00612 planApi.grant](../../frontend/src/components/HostPlans.jsx#L89)<br>[H02087 loadData](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L90) | — | `busy` · `e` |
| [H02093 handleConfirmToggle](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L204) | [E02655](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L533) | — | — | [H00609 planApi.save](../../frontend/src/components/HostPlans.jsx#L67)<br>[H01779 extractPlanFeatures](../../frontend/src/components/subscription/subscription-helpers.js#L119)<br>[H02087 loadData](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L90) | — | `!toggleTarget &#124;&#124; busy` · `toggleTarget.active` · `e` |
| [H02094 handleConfirmRevoke](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L238) | [E02651](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L500) | `host` | — | [H00613 planApi.revoke](../../frontend/src/components/HostPlans.jsx#L96)<br>[H02087 loadData](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L90) | — | `!host &#124;&#124; busy` · `e` |

## [frontend/src/pages/admin/StaffAccountForm.jsx](../../frontend/src/pages/admin/StaffAccountForm.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02095 StaffAccountForm](../../frontend/src/pages/admin/StaffAccountForm.jsx#L22) | — | `{onCreated}` | `JSXElement` | — | — | `created.channel === 'EMAIL'` · `busy` |
| [H02096 submit](../../frontend/src/pages/admin/StaffAccountForm.jsx#L44) | [E02656](../../frontend/src/pages/admin/StaffAccountForm.jsx#L72) | `event` | — | [H02635 adminApi.createStaff](../../frontend/src/services/admin.js#L32) | — | `submitting.current` · `failure` |

## [frontend/src/pages/host/HostDashboardPage.jsx](../../frontend/src/pages/host/HostDashboardPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02126 money](../../frontend/src/pages/host/HostDashboardPage.jsx#L31) | [H02128 HostDashboardContent](../../frontend/src/pages/host/HostDashboardPage.jsx#L57) | `value` | `ConditionalExpression` | — | — | `value == null` |
| [H02127 HostOnboarding](../../frontend/src/pages/host/HostDashboardPage.jsx#L38) | — | `{canRegister=false,checking=false,error=…,pendingCount=0}` | `JSXElement` | — | — | `pending` · `canRegister` · `!checking&&!error` |
| [H02128 HostDashboardContent](../../frontend/src/pages/host/HostDashboardPage.jsx#L57) | — | `{ data, onRefresh, loading }` | `ArrowFunctionExpression` · `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H00618 useHostPlan](../../frontend/src/components/HostPlans.jsx#L177)<br>[H02843 hostApi.registrationEligibility](../../frontend/src/services/host.js#L240)<br>[H02126 money](../../frontend/src/pages/host/HostDashboardPage.jsx#L31) | — | `!controller.signal.aborted` · `!hasProperty` · `properties.length === 0` · `recentViewings.length === 0` · `property.status === 'ACTIVE'` |
| [H02129 HostDashboardPage](../../frontend/src/pages/host/HostDashboardPage.jsx#L363) | — | — | `ArrowFunctionExpression` · `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H02856 hostApi.dashboard](../../frontend/src/services/host.js#L426) | — | `!controller.signal.aborted` · `state.loading` · `state.error` |
| [H02130 handleRefresh](../../frontend/src/pages/host/HostDashboardPage.jsx#L387) | [E02722](../../frontend/src/pages/host/HostDashboardPage.jsx#L388) · [E02723](../../frontend/src/pages/host/HostDashboardPage.jsx#L402) · [E02724](../../frontend/src/pages/host/HostDashboardPage.jsx#L412) | — | `CallExpression` | — | — | — |

## [frontend/src/pages/staff/StaffDashboardPage.jsx](../../frontend/src/pages/staff/StaffDashboardPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02533 StaffDashboardPage](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L25) | — | — | `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H01114 useStaffLoad](../../frontend/src/components/StaffUI.jsx#L40)<br>[H01853 useCommunityLive](../../frontend/src/components/useCommunityLive.js#L16)<br>[H02534 selectFilter](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L39)<br>[H01112 staffDate](../../frontend/src/components/StaffUI.jsx#L24) | — | `state.loading &#124;&#124; state.error` · `params.get('view') === 'content-moderation'` · `params.get('view') === 'feedback-verification'` · `type === 'PROPERTY'` · `queryFilter === type` · `item.status === 'IN_PROGRESS'` · `item.detailLink` · `queryFilter === 'FEEDBACK'` … |
| [H02534 selectFilter](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L39) | [H02533 StaffDashboardPage](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L25) · [E03530](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L51) · [E03531](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L52) | `type` | — | — | — | `params.has('view')` |

## [frontend/src/routing/admin-navigation.js](../../frontend/src/routing/admin-navigation.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02601 getAdminDashboardView](../../frontend/src/routing/admin-navigation.js#L27) | [H01944 OperationsLayout](../../frontend/src/layouts/PortalLayout.jsx#L163)<br>[H02081 AdminDashboardPage](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L170) | `params` | `ConditionalExpression` | — | — | `Object.hasOwn(adminDashboardViews, view)` |

## [frontend/src/services/admin.js](../../frontend/src/services/admin.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02634 page](../../frontend/src/services/admin.js#L18) | [H02637 adminApi.list](../../frontend/src/services/admin.js#L59) | `data` | `Identifier` | — | — | `biểu thức tại dòng 4` · `ApiError` |
| [H02635 adminApi.createStaff](../../frontend/src/services/admin.js#L32) | [H02096 submit](../../frontend/src/pages/admin/StaffAccountForm.jsx#L44) | `values` | `Identifier` | [H02659 request](../../frontend/src/services/auth.js#L60) | — | `biểu thức tại dòng 10` · `ApiError` |
| [H02636 adminApi.dashboard](../../frontend/src/services/admin.js#L49) | [H02081 AdminDashboardPage](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L170) | `signal` | `Identifier` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00010` | `biểu thức tại dòng 16` · `ApiError` |
| [H02637 adminApi.list](../../frontend/src/services/admin.js#L59) | [H02081 AdminDashboardPage](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L170) | `view, filters, signal` | `CallExpression` | [H02634 page](../../frontend/src/services/admin.js#L18)<br>[H02659 request](../../frontend/src/services/auth.js#L60) | `A00011` · `A00014` · `A00015` | `!endpoint` · `ApiError` |
| [H02638 adminApi.changeAccountStatus](../../frontend/src/services/admin.js#L68) | [H02084 saveAccountStatus](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L220) | `userId, status` | `Identifier` | [H02659 request](../../frontend/src/services/auth.js#L60) | — | `account?.userId !== userId &#124;&#124; account.status !== status` · `ApiError` |

## [frontend/tests/admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03583 read](../../frontend/tests/admin-host-plans.test.js#L31) | — | `rel` | `CallExpression` | — | — | — |

## [frontend/tests/host-subscription.test.js](../../frontend/tests/host-subscription.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03664 read](../../frontend/tests/host-subscription.test.js#L32) | — | `rel` | `CallExpression` | — | — | — |
| [H03665 mkFile](../../frontend/tests/host-subscription.test.js#L209) | — | `i` | `ObjectExpression` | — | — | — |

## [mobile/src/components/host/landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04526 LandlordDashboard](../../mobile/src/components/host/landlord-dashboard.tsx#L27) | — | — | `JSXElement` | [H04973 useAuth](../../mobile/src/context/auth-context.tsx#L56)<br>[H04985 useHost](../../mobile/src/context/host-context.tsx#L177)<br>[H04971 useReducedMotionPreference](../../mobile/src/constants/motion.ts#L134)<br>[H05398 roomCounts](../../mobile/src/services/host.ts#L73) | — | `rooms` · `overview` · `scope` · `host.data.inbox.unreadCount>99` · `properties.length>1` · `properties.length===1` · `pending?.length===0` · `overview.pendingRegistrationCount>0` … |
| [H04527 go](../../mobile/src/components/host/landlord-dashboard.tsx#L33) | — | — | `CallExpression` | — | — | — |
| [H04528 go](../../mobile/src/components/host/landlord-dashboard.tsx#L33) | — | — | `CallExpression` | — | — | — |
| [H04529 go](../../mobile/src/components/host/landlord-dashboard.tsx#L33) | — | — | `CallExpression` | — | — | — |
| [H04530 go](../../mobile/src/components/host/landlord-dashboard.tsx#L33) | — | — | `CallExpression` | — | — | — |

## [src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06053 HostPlanConfiguration.addInterceptors](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L30) | — | `registry · InterceptorRegistry` | `void` | [H08073 HostPlanService.has](../../src/main/java/org/hlrcs/service/HostPlanService.java#L130)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08074 HostPlanService.require](../../src/main/java/org/hlrcs/service/HostPlanService.java#L138) | — | `(!(handler instanceof HandlerMethod method)) → trả về sớm` · `(feature == Feature.ROOM_DEPOSIT && (plans.has(auth.getCurrentUser().getUserId(), Feature.E_INVOICE))) → trả về sớm` |
| [H06054 HostPlanConfiguration.preHandle](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L37) | — | `request · HttpServletRequest` · `response · HttpServletResponse` · `handler · Object` | `boolean` | [H08073 HostPlanService.has](../../src/main/java/org/hlrcs/service/HostPlanService.java#L130)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08074 HostPlanService.require](../../src/main/java/org/hlrcs/service/HostPlanService.java#L138) | — | `(!(handler instanceof HandlerMethod method)) → trả về sớm` · `(feature == Feature.ROOM_DEPOSIT && (plans.has(auth.getCurrentUser().getUserId(), Feature.E_INVOICE))) → trả về sớm` |

## [src/main/java/org/hlrcs/configuration/HostPlanConflictAdvice.java](../../src/main/java/org/hlrcs/configuration/HostPlanConflictAdvice.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06055 HostPlanConflictAdvice.conflict](../../src/main/java/org/hlrcs/configuration/HostPlanConflictAdvice.java#L20) | — | — | `ResponseEntity<?>` | — | — | — |

## [src/main/java/org/hlrcs/configuration/HostPlanDefaults.java](../../src/main/java/org/hlrcs/configuration/HostPlanDefaults.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06056 HostPlanDefaults.run](../../src/main/java/org/hlrcs/configuration/HostPlanDefaults.java#L17) | — | `args · org.springframework.boot.ApplicationArguments` | `void` | [H08082 HostPlanService.ensureFree](../../src/main/java/org/hlrcs/service/HostPlanService.java#L289) | — | — |

## [src/main/java/org/hlrcs/controller/AdminOverviewController.java](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06085 AdminOverviewController.dashboard](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L39) | — | — | `ApiResponse<AdminOverviewService.Overview>` | [H07514 AdminOverviewService.overview](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L87) | `A00010` | — |
| [H06086 AdminOverviewController.accounts](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L49) | — | `q · String @RequestParam(defaultValue = "")` · `role · String @RequestParam(defaultValue = "ALL")` · `page · int @RequestParam(defaultValue = "0")` · `size · int @RequestParam(defaultValue = "8")` | `ApiResponse<AdminOverviewService.Page<AdminOverviewService.Account>>` | [H07515 AdminOverviewService.accounts](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L105) | `A00011` | — |
| [H06087 AdminOverviewController.createStaff](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L60) | — | `principal · CustomUserDetails @AuthenticationPrincipal` · `request · CreateStaffAccountRequest @Valid @RequestBody` | `ApiResponse<StaffAccountService.Created>` | [H09060 StaffAccountService.create](../../src/main/java/org/hlrcs/service/StaffAccountService.java#L57) | `A00012` | — |
| [H06088 AdminOverviewController.changeAccountStatus](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L77) | — | `principal · CustomUserDetails @AuthenticationPrincipal` · `userId · int @PathVariable` · `request · AccountStatusRequest @Valid @RequestBody` | `ApiResponse<AdminOverviewService.Account>` | [H07516 AdminOverviewService.changeAccountStatus](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L122) | `A00013` | — |
| [H06089 AdminOverviewController.assignments](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L93) | — | `q · String @RequestParam(defaultValue = "")` · `unassigned · boolean @RequestParam(defaultValue = "false")` · `page · int @RequestParam(defaultValue = "0")` · `size · int @RequestParam(defaultValue = "8")` | `ApiResponse<AdminOverviewService.Page<PropertyRegistrationRepository.AssignmentOverview>>` | [H07519 AdminOverviewService.assignments](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L185) | `A00014` | — |
| [H06090 AdminOverviewController.activity](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L103) | — | `page · int @RequestParam(defaultValue = "0")` · `size · int @RequestParam(defaultValue = "8")` | `ApiResponse<AdminOverviewService.Page<AdminOverviewService.Activity>>` | [H07520 AdminOverviewService.activities](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L196) | `A00015` | — |

## [src/main/java/org/hlrcs/controller/HostDashboardController.java](../../src/main/java/org/hlrcs/controller/HostDashboardController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06201 HostDashboardController.dashboard](../../src/main/java/org/hlrcs/controller/HostDashboardController.java#L38) | — | — | `ApiResponse<HostDashboardResponse>` | [H08038 HostDashboardService.getDashboard](../../src/main/java/org/hlrcs/service/HostDashboardService.java#L54) | `A00129` | — |
| [H06202 HostDashboardController.postTemplates](../../src/main/java/org/hlrcs/controller/HostDashboardController.java#L53) | — | — | `ApiResponse<List<HostPostTemplateProperty>>` | [H08037 HostDashboardService.getPostTemplateProperties](../../src/main/java/org/hlrcs/service/HostDashboardService.java#L43) | `A00130` | — |

## [src/main/java/org/hlrcs/controller/HostPlanController.java](../../src/main/java/org/hlrcs/controller/HostPlanController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06219 HostPlanController.hosts](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L32) | — | `q · String @RequestParam(defaultValue = "")` | `Object` | [H07392 UserRepository.findByRoleAndStatusOrderByUserIdAsc](../../src/main/java/org/hlrcs/repository/UserRepository.java#L59) | `A00147` · `users` | `(search.length() > 100) → dừng bằng ngoại lệ` · `org.hlrcs.exception.AppException` |
| [H06220 HostPlanController.catalog](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L42) | — | — | `Object` | [H08075 HostPlanService.allPlans](../../src/main/java/org/hlrcs/service/HostPlanService.java#L145) | `A00148` | — |
| [H06221 HostPlanController.mine](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L54) | — | — | `Object` | [H08070 HostPlanService.accessStatus](../../src/main/java/org/hlrcs/service/HostPlanService.java#L78)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | `A00149` | — |
| [H06222 HostPlanController.overview](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L64) | — | — | `Object` | [H08084 HostPlanService.overview](../../src/main/java/org/hlrcs/service/HostPlanService.java#L323) | `A00150` | — |
| [H06223 HostPlanController.list](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L74) | — | — | `Object` | [H08075 HostPlanService.allPlans](../../src/main/java/org/hlrcs/service/HostPlanService.java#L145) | `A00151` | — |
| [H06224 HostPlanController.create](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L84) | — | `input · HostPlanService.PlanInput @RequestBody` | `Object` | [H08076 HostPlanService.save](../../src/main/java/org/hlrcs/service/HostPlanService.java#L155) | `A00152` | — |
| [H06225 HostPlanController.describe](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L95) | — | `facts · HostPlanDescriptionService.Facts @Valid @RequestBody` | `ApiResponse<HostPlanDescriptionService.Suggestion>` | [H08048 HostPlanDescriptionService.generate](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L89) | `A00153` | — |
| [H06226 HostPlanController.update](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L109) | — | `id · long @PathVariable` · `input · HostPlanService.PlanInput @RequestBody` | `Object` | [H08076 HostPlanService.save](../../src/main/java/org/hlrcs/service/HostPlanService.java#L155) | `A00154` | — |
| [H06227 HostPlanController.status](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L120) | — | `id · int @PathVariable` | `Object` | [H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93)<br>[H08080 HostPlanService.history](../../src/main/java/org/hlrcs/service/HostPlanService.java#L269) | `A00155` | — |
| [H06228 HostPlanController.grant](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L131) | — | `id · int @PathVariable` · `input · Grant @RequestBody` | `Object` | [H08077 HostPlanService.grant](../../src/main/java/org/hlrcs/service/HostPlanService.java#L179) | `A00156` | — |
| [H06229 HostPlanController.revoke](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L142) | — | `id · int @PathVariable` | `Object` | [H08079 HostPlanService.revoke](../../src/main/java/org/hlrcs/service/HostPlanService.java#L234) | `A00157` | — |

## [src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java](../../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06230 HostPlanPurchaseController.checkout](../../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L39) | — | — | `ApiResponse<HostPlanPurchaseService.Checkout>` | [H08053 HostPlanPurchaseService.checkout](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L87) | `A00158` | — |
| [H06231 HostPlanPurchaseController.start](../../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L55) | — | `input · StartRequest @Valid @RequestBody` | `ApiResponse<HostPlanPurchaseService.Order>` | [H08054 HostPlanPurchaseService.start](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L100) | `A00159` | — |
| [H06232 HostPlanPurchaseController.status](../../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L71) | — | `orderCode · long @PathVariable` | `ApiResponse<HostPlanPurchaseService.Order>` | [H08055 HostPlanPurchaseService.status](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L143) | `A00160` | — |
| [H06233 HostPlanPurchaseController.webhook](../../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L85) | — | `payload · JsonNode @RequestBody` | `ResponseEntity<Void>` | [H08056 HostPlanPurchaseService.webhook](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L158) | `A00161` | — |

## [src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java](../../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06976 HostPlanPurchaseRepository.findByOrderCodeAndHostId](../../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java#L30) | [H08055 HostPlanPurchaseService.status](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L143) | `orderCode · Long` · `hostId · Integer` | `Optional<HostPlanPurchase>` | — | — | — |
| [H06977 HostPlanPurchaseRepository.findFirstByHostIdAndPlanIdAndStatusOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java#L38) | [H08058 HostPlanPurchaseService.reserve](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L205) | `hostId · Integer` · `planId · Long` · `status · Status` | `Optional<HostPlanPurchase>` | — | — | — |
| [H06978 HostPlanPurchaseRepository.findTop10ByStatusAndNextCheckAtLessThanEqualOrderByNextCheckAtAsc](../../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java#L47) | [H08057 HostPlanPurchaseService.reconcileOpenOrders](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L174) | `status · Status` · `cutoff · Instant` | `List<HostPlanPurchase>` | — | — | — |
| [H06979 HostPlanPurchaseRepository.lockByOrderCode](../../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java#L58) | [H08054 HostPlanPurchaseService.start](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L100)<br>[H08057 HostPlanPurchaseService.reconcileOpenOrders](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L174)<br>[H08059 HostPlanPurchaseService.reconcile](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L251)<br>[H08060 HostPlanPurchaseService.apply](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L270) | `orderCode · Long` | `Optional<HostPlanPurchase>` | — | — | — |

## [src/main/java/org/hlrcs/repository/HostPlanRepository.java](../../src/main/java/org/hlrcs/repository/HostPlanRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06980 HostPlanRepository.findByCode](../../src/main/java/org/hlrcs/repository/HostPlanRepository.java#L12) | [H08081 HostPlanService.freeAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L275)<br>[H08082 HostPlanService.ensureFree](../../src/main/java/org/hlrcs/service/HostPlanService.java#L289) | `code · String` | `java.util.Optional<HostPlan>` | — | — | — |

## [src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06981 HostSubscriptionRepository.futureTransitions](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L20) | [H08498 RealtimeDeadlines.initializeFutureTransitions](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L97) | `after · Long @org.springframework.data.repository.query.Param("after")` · `now · java.time.Instant @org.springframework.data.repository.query.Param("now")` · `page · org.springframework.data.domain.Pageable` | `List<HostSubscription>` | — | — | — |
| [H06982 HostSubscriptionRepository.findByHostIdAndRevokedAtIsNull](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L28) | [H08077 HostPlanService.grant](../../src/main/java/org/hlrcs/service/HostPlanService.java#L179)<br>[H08078 HostPlanService.activatePurchase](../../src/main/java/org/hlrcs/service/HostPlanService.java#L196)<br>[H08079 HostPlanService.revoke](../../src/main/java/org/hlrcs/service/HostPlanService.java#L234) | `host · Integer` | `List<HostSubscription>` | — | — | — |
| [H06983 HostSubscriptionRepository.existsByHostIdAndStartsAtLessThanEqual](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L35) | [H08072 HostPlanService.legacyAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L113)<br>[H10292 HostPlanTransitionTests.previousSubscriptionOrTransitionEndBringsHostBackToFree](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L91)<br>[H10293 HostPlanTransitionTests.adminCanRevokeTransitionAccessWithoutAnExistingSubscription](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L102) | `host · Integer` · `now · java.time.Instant` | `boolean` | — | — | — |
| [H06984 HostSubscriptionRepository.findTop500ByOrderByIdDesc](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L41) | [H08084 HostPlanService.overview](../../src/main/java/org/hlrcs/service/HostPlanService.java#L323) | — | `List<HostSubscription>` | — | — | — |
| [H06985 HostSubscriptionRepository.effective](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L48) | [H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93)<br>[H10291 HostPlanTransitionTests.effectiveSubscriptionReplacesTransitionRights](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L80) | `host · Integer` · `now · java.time.Instant` · `page · org.springframework.data.domain.Pageable` | `List<HostSubscription>` | — | — | — |
| [H06986 HostSubscriptionRepository.findByActiveHostId](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L55) | — | `hostId · Integer` | `Optional<HostSubscription>` | — | — | — |
| [H06987 HostSubscriptionRepository.findTop50ByHostIdOrderByIdDesc](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L62) | [H08080 HostPlanService.history](../../src/main/java/org/hlrcs/service/HostPlanService.java#L269)<br>[H09734 HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L101)<br>[H09735 HostPlanPayOsTests.backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L160) | `hostId · Integer` | `List<HostSubscription>` | — | — | — |

## [src/main/java/org/hlrcs/service/AdminOverviewService.java](../../src/main/java/org/hlrcs/service/AdminOverviewService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07511 AdminOverviewService.requireAdmin](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L53) | [H07514 AdminOverviewService.overview](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L87)<br>[H07515 AdminOverviewService.accounts](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L105)<br>[H07519 AdminOverviewService.assignments](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L185)<br>[H07520 AdminOverviewService.activities](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L196) | — | `void` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | — | `(actor.getRole() != UserRole.ADMIN &#124;&#124; actor.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ` · `AppException` |
| [H07512 AdminOverviewService.page](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L66) | [H07515 AdminOverviewService.accounts](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L105)<br>[H07519 AdminOverviewService.assignments](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L185)<br>[H07520 AdminOverviewService.activities](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L196) | `page · int` · `size · int` | `PageRequest` | — | — | `(page < 0 &#124;&#124; size < 1 &#124;&#124; size > 100) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H07513 AdminOverviewService.search](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L79) | [H07515 AdminOverviewService.accounts](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L105)<br>[H07519 AdminOverviewService.assignments](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L185) | `q · String` | `String` | — | — | `(q != null && q.length() > 200) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H07514 AdminOverviewService.overview](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L87) | [H06085 AdminOverviewController.dashboard](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L39) | — | `Overview` | [H07511 AdminOverviewService.requireAdmin](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L53)<br>[H07389 UserRepository.countByRole](../../src/main/java/org/hlrcs/repository/UserRepository.java#L37)<br>[H07392 UserRepository.findByRoleAndStatusOrderByUserIdAsc](../../src/main/java/org/hlrcs/repository/UserRepository.java#L59)<br>[H07104 PropertyRegistrationRepository.countByAssignedStaff_UserId](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L50)<br>[H07105 PropertyRegistrationRepository.countByAssignedStaff_UserIdAndStatus](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L57)<br>[H07390 UserRepository.countByStatus](../../src/main/java/org/hlrcs/repository/UserRepository.java#L44)<br>[H07101 PropertyRegistrationRepository.countByStatus](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L31)<br>[H07103 PropertyRegistrationRepository.countByAssignedStaffIsNullAndStatus](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L43)<br>[H07115 PropertyRegistrationRepository.findAdminAssignments](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L82)<br>[H07521 AdminOverviewService.activityRows](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L205) | `users` · `property_registrations` · `properties` | — |
| [H07515 AdminOverviewService.accounts](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L105) | [H06086 AdminOverviewController.accounts](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L49) | `q · String` · `role · String` · `page · int` · `size · int` | `Page<Account>` | [H07511 AdminOverviewService.requireAdmin](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L53)<br>[H07391 UserRepository.findAdminAccounts](../../src/main/java/org/hlrcs/repository/UserRepository.java#L51)<br>[H07513 AdminOverviewService.search](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L79)<br>[H07512 AdminOverviewService.page](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L66) | `users` | `BadRequestException` |
| [H07516 AdminOverviewService.changeAccountStatus](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L122) | [H06088 AdminOverviewController.changeAccountStatus](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L77) | `principal · User` · `userId · int` · `status · UserStatus` | `Account` | [H07517 AdminOverviewService.lockAccount](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L161)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42)<br>[H07518 AdminOverviewService.account](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L173) | `moderation_logs` | `(adminId == userId) → dừng bằng ngoại lệ` · `BadRequestException, AppException` |
| [H07517 AdminOverviewService.lockAccount](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L161) | [H07516 AdminOverviewService.changeAccountStatus](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L122) | `userId · int` | `User` | [H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67) | `users` | — |
| [H07518 AdminOverviewService.account](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L173) | [H07516 AdminOverviewService.changeAccountStatus](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L122) | `user · User` | `Account` | — | — | — |
| [H07519 AdminOverviewService.assignments](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L185) | [H06089 AdminOverviewController.assignments](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L93) | `q · String` · `unassigned · boolean` · `page · int` · `size · int` | `Page<PropertyRegistrationRepository.AssignmentOverview>` | [H07511 AdminOverviewService.requireAdmin](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L53)<br>[H07115 PropertyRegistrationRepository.findAdminAssignments](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L82)<br>[H07513 AdminOverviewService.search](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L79)<br>[H07512 AdminOverviewService.page](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L66) | `property_registrations` | — |
| [H07520 AdminOverviewService.activities](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L196) | [H06090 AdminOverviewController.activity](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L103) | `page · int` · `size · int` | `Page<Activity>` | [H07511 AdminOverviewService.requireAdmin](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L53)<br>[H07512 AdminOverviewService.page](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L66)<br>[H07521 AdminOverviewService.activityRows](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L205) | — | — |
| [H07521 AdminOverviewService.activityRows](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L205) | [H07514 AdminOverviewService.overview](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L87)<br>[H07520 AdminOverviewService.activities](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L196) | `page · int` · `size · int` | `Page<Activity>` | — | `moderation_logs` | — |

## [src/main/java/org/hlrcs/service/HostDashboardService.java](../../src/main/java/org/hlrcs/service/HostDashboardService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08037 HostDashboardService.getPostTemplateProperties](../../src/main/java/org/hlrcs/service/HostDashboardService.java#L43) | [H06202 HostDashboardController.postTemplates](../../src/main/java/org/hlrcs/controller/HostDashboardController.java#L53) | — | `List<HostPostTemplateProperty>` | [H07496 AccommodationService.shareableProperties](../../src/main/java/org/hlrcs/service/AccommodationService.java#L472)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | — | — |
| [H08038 HostDashboardService.getDashboard](../../src/main/java/org/hlrcs/service/HostDashboardService.java#L54) | [H06201 HostDashboardController.dashboard](../../src/main/java/org/hlrcs/controller/HostDashboardController.java#L38)<br>[H09549 DepositOutcomeTests.cashSuccessReservesInsteadOfRentingAndDuplicateConfirmDoesNotDuplicateMail](../../src/test/java/org/hlrcs/DepositOutcomeTests.java#L139) | — | `HostDashboardResponse` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07135 PropertyRepository.dashboardRows](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L33)<br>[H06855 BookingRepository.findTop5ByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L207)<br>[H07263 RoomRepository.inventoryCounts](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L25)<br>[H06854 BookingRepository.countByRoomType_Property_Owner_UserIdAndStatus](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L199)<br>[H07127 PropertyRegistrationRepository.countByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L189) | `properties` · `bookings` · `rooms` · `property_registrations` | — |

## [src/main/java/org/hlrcs/service/HostPlanDescriptionService.java](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08048 HostPlanDescriptionService.generate](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L89) | [H06225 HostPlanController.describe](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L95)<br>[H10284 HostPlanDescriptionServiceTests.usesHhTechWithOnlyPlanFactsAndLimitsRepeatCalls](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L47)<br>[H10285 HostPlanDescriptionServiceTests.rejectsDescriptionsThatCannotBeSaved](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L64)<br>[H10286 HostPlanDescriptionServiceTests.reportsMissingConfigurationWithoutSendingARequest](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L71) | `facts · Facts` | `Suggestion` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07930 ContractVisionGateway.enabled](../../src/main/java/org/hlrcs/service/ContractVisionGateway.java#L90)<br>[H08049 HostPlanDescriptionService.reserveRequest](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L135)<br>[H07936 ContractVisionGateway.describePlan](../../src/main/java/org/hlrcs/service/ContractVisionGateway.java#L153)<br>[H08050 HostPlanDescriptionService.unavailable](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L148)<br>[H08051 HostPlanDescriptionService.invalidDescription](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L157)<br>[H07941 ContractVisionGateway.answer](../../src/main/java/org/hlrcs/service/ContractVisionGateway.java#L262) | — | `(user.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ` · `(!gateway.enabled()) → dừng bằng ngoại lệ` · `(response.statusCode() == 429) → dừng bằng ngoại lệ` · `(response.statusCode() != 200) → dừng bằng ngoại lệ` · `(response.body().length > 65536) → dừng bằng ngoại lệ` · `(answer.isBlank()) → dừng bằng ngoại lệ` · `AppException` |
| [H08049 HostPlanDescriptionService.reserveRequest](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L135) | [H08048 HostPlanDescriptionService.generate](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L89) | `userId · Integer` | `void` | — | — | `(recent.putIfAbsent(userId, now) != null) → dừng bằng ngoại lệ` · `AppException` |
| [H08050 HostPlanDescriptionService.unavailable](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L148) | [H08048 HostPlanDescriptionService.generate](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L89) | — | `AppException` | — | — | — |
| [H08051 HostPlanDescriptionService.invalidDescription](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L157) | [H08048 HostPlanDescriptionService.generate](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L89) | — | `AppException` | — | — | — |

## [src/main/java/org/hlrcs/service/HostPlanPurchaseService.java](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08052 HostPlanPurchaseService.HostPlanPurchaseService](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L58) | — | `purchases · HostPlanPurchaseRepository` · `plans · HostPlanRepository` · `banks · BankRepository` · `users · UserRepository` · `auth · AuthService` · `subscriptions · HostPlanService` · `payOs · PayOsClient` · `transactionManager · PlatformTransactionManager` | — | — | — | — |
| [H08053 HostPlanPurchaseService.checkout](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L87) | [H06230 HostPlanPurchaseController.checkout](../../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L39) | — | `Checkout` | [H06776 PayOsClient.enabled](../../src/main/java/org/hlrcs/payment/provider/PayOsClient.java#L72) | — | — |
| [H08054 HostPlanPurchaseService.start](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L100) | [H06231 HostPlanPurchaseController.start](../../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L55) | `planId · long` · `revision · Long` | `Order` | [H06776 PayOsClient.enabled](../../src/main/java/org/hlrcs/payment/provider/PayOsClient.java#L72)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08058 HostPlanPurchaseService.reserve](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L205)<br>[H08064 HostPlanPurchaseService.view](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L349)<br>[H06779 PayOsClient.create](../../src/main/java/org/hlrcs/payment/provider/PayOsClient.java#L109)<br>[H06782 PayOsClient.lookup](../../src/main/java/org/hlrcs/payment/provider/PayOsClient.java#L156)<br>[H08060 HostPlanPurchaseService.apply](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L270)<br>[H08055 HostPlanPurchaseService.status](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L143)<br>[H06979 HostPlanPurchaseRepository.lockByOrderCode](../../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java#L58)<br>[H08063 HostPlanPurchaseService.matches](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L337)<br>[H08067 HostPlanPurchaseService.payOsMismatch](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L389) | `host_plan_purchases` | `(!payOs.enabled()) → dừng bằng ngoại lệ` · `(order.getPaymentLinkId() != null &#124;&#124; !order.getExpiresAt().isAfter(Instant.now())) → trả về sớm` · `(!matches(current, payment.link())) → dừng bằng ngoại lệ` · `AppException` |
| [H08055 HostPlanPurchaseService.status](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L143) | [H06232 HostPlanPurchaseController.status](../../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L71)<br>[H08054 HostPlanPurchaseService.start](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L100) | `orderCode · long` | `Order` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08065 HostPlanPurchaseService.canPurchase](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L371)<br>[H08066 HostPlanPurchaseService.unavailableHost](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L380)<br>[H06976 HostPlanPurchaseRepository.findByOrderCodeAndHostId](../../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java#L30) | `host_plan_purchases` | `(!canPurchase(user)) → dừng bằng ngoại lệ` |
| [H08056 HostPlanPurchaseService.webhook](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L158) | [H06233 HostPlanPurchaseController.webhook](../../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L85) | `payload · JsonNode` | `void` | [H06783 PayOsClient.verifyWebhook](../../src/main/java/org/hlrcs/payment/provider/PayOsClient.java#L168)<br>[H08059 HostPlanPurchaseService.reconcile](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L251) | `host_plan_purchases` | `(order == null &#124;&#124; order.getStatus() == Status.PAID) → trả về sớm` |
| [H08057 HostPlanPurchaseService.reconcileOpenOrders](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L174) | [H09735 HostPlanPayOsTests.backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L160) | — | `void` | [H06776 PayOsClient.enabled](../../src/main/java/org/hlrcs/payment/provider/PayOsClient.java#L72)<br>[H06978 HostPlanPurchaseRepository.findTop10ByStatusAndNextCheckAtLessThanEqualOrderByNextCheckAtAsc](../../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java#L47)<br>[H06979 HostPlanPurchaseRepository.lockByOrderCode](../../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java#L58)<br>[H08059 HostPlanPurchaseService.reconcile](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L251) | `host_plan_purchases` | `(!payOs.enabled()) → trả về sớm` |
| [H08058 HostPlanPurchaseService.reserve](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L205) | [H08054 HostPlanPurchaseService.start](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L100) | `host · int` · `planId · long` · `revision · Long` | `HostPlanPurchase` | [H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H08065 HostPlanPurchaseService.canPurchase](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L371)<br>[H08066 HostPlanPurchaseService.unavailableHost](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L380)<br>[H06977 HostPlanPurchaseRepository.findFirstByHostIdAndPlanIdAndStatusOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java#L38) | `users` · `host_plan_purchases` | `(!canPurchase(owner)) → dừng bằng ngoại lệ` · `(pending.isPresent()) → trả về sớm` · `(plan.getPrice().signum() <= 0 &#124;&#124; plan.getDurationDays() < 1 &#124;&#124; plan.getDurationDays() > 3650) → dừng bằng ngoại lệ` · `(!Objects.equals(plan.getRevision(), revision)) → dừng bằng ngoại lệ` · `AppException` |
| [H08059 HostPlanPurchaseService.reconcile](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L251) | [H08056 HostPlanPurchaseService.webhook](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L158)<br>[H08057 HostPlanPurchaseService.reconcileOpenOrders](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L174) | `orderCode · long` | `void` | [H06782 PayOsClient.lookup](../../src/main/java/org/hlrcs/payment/provider/PayOsClient.java#L156)<br>[H08060 HostPlanPurchaseService.apply](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L270)<br>[H06979 HostPlanPurchaseRepository.lockByOrderCode](../../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java#L58)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | `host_plan_purchases` | — |
| [H08060 HostPlanPurchaseService.apply](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L270) | [H08054 HostPlanPurchaseService.start](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L100)<br>[H08059 HostPlanPurchaseService.reconcile](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L251) | `orderCode · long` · `verified · PayOsClient.Link` | `void` | [H06979 HostPlanPurchaseRepository.lockByOrderCode](../../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java#L58)<br>[H08063 HostPlanPurchaseService.matches](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L337)<br>[H08067 HostPlanPurchaseService.payOsMismatch](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L389)<br>[H08061 HostPlanPurchaseService.recordPayment](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L300)<br>[H08062 HostPlanPurchaseService.closeUnpaid](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L327)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | `host_plan_purchases` | `(purchase.getStatus() == Status.PAID) → trả về sớm` · `(!matches(purchase, verified)) → dừng bằng ngoại lệ` |
| [H08061 HostPlanPurchaseService.recordPayment](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L300) | [H08060 HostPlanPurchaseService.apply](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L270) | `purchase · HostPlanPurchase` · `verified · PayOsClient.Link` | `void` | [H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H08065 HostPlanPurchaseService.canPurchase](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L371)<br>[H08078 HostPlanService.activatePurchase](../../src/main/java/org/hlrcs/service/HostPlanService.java#L196) | `users` | — |
| [H08062 HostPlanPurchaseService.closeUnpaid](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L327) | [H08060 HostPlanPurchaseService.apply](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L270) | `purchase · HostPlanPurchase` · `verified · PayOsClient.Link` · `status · Status` | `void` | — | — | — |
| [H08063 HostPlanPurchaseService.matches](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L337) | [H08054 HostPlanPurchaseService.start](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L100)<br>[H08060 HostPlanPurchaseService.apply](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L270) | `order · HostPlanPurchase` · `link · PayOsClient.Link` | `boolean` | — | — | — |
| [H08064 HostPlanPurchaseService.view](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L349) | [H08054 HostPlanPurchaseService.start](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L100) | `order · HostPlanPurchase` | `Order` | [H06778 PayOsClient.checkoutUrl](../../src/main/java/org/hlrcs/payment/provider/PayOsClient.java#L99)<br>[H06833 BankRepository.findByBin](../../src/main/java/org/hlrcs/repository/BankRepository.java#L31) | `banks` | — |
| [H08065 HostPlanPurchaseService.canPurchase](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L371) | [H08055 HostPlanPurchaseService.status](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L143)<br>[H08058 HostPlanPurchaseService.reserve](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L205)<br>[H08061 HostPlanPurchaseService.recordPayment](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L300) | `user · User` | `boolean` | — | — | — |
| [H08066 HostPlanPurchaseService.unavailableHost](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L380) | [H08055 HostPlanPurchaseService.status](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L143)<br>[H08058 HostPlanPurchaseService.reserve](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L205) | — | `AppException` | — | — | — |
| [H08067 HostPlanPurchaseService.payOsMismatch](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L389) | [H08054 HostPlanPurchaseService.start](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L100)<br>[H08060 HostPlanPurchaseService.apply](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L270) | — | `AppException` | — | — | — |

## [src/main/java/org/hlrcs/service/HostPlanService.java](../../src/main/java/org/hlrcs/service/HostPlanService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08068 HostPlanService.planChanged](../../src/main/java/org/hlrcs/service/HostPlanService.java#L33) | [H08077 HostPlanService.grant](../../src/main/java/org/hlrcs/service/HostPlanService.java#L179)<br>[H08078 HostPlanService.activatePurchase](../../src/main/java/org/hlrcs/service/HostPlanService.java#L196)<br>[H08079 HostPlanService.revoke](../../src/main/java/org/hlrcs/service/HostPlanService.java#L234) | `owner · int` | `void` | [H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42)<br>[H08787 RoomRealtime.entitlement](../../src/main/java/org/hlrcs/service/RoomRealtime.java#L31) | — | — |
| [H08069 HostPlanService.configureLegacyAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L57) | [H10288 HostPlanTransitionTests.setUp](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L54)<br>[H10292 HostPlanTransitionTests.previousSubscriptionOrTransitionEndBringsHostBackToFree](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L91) | `cutoff · String @org.springframework.beans.factory.annotation.Value("${app.host-plans.legacy-host-cutoff}")` · `until · String @org.springframework.beans.factory.annotation.Value("${app.host-plans.legacy-access-until:}")` | `void` | — | — | — |
| [H08070 HostPlanService.accessStatus](../../src/main/java/org/hlrcs/service/HostPlanService.java#L78) | [H06221 HostPlanController.mine](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L54) | `host · int` | `AccessStatus` | [H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93)<br>[H08088 HostPlanService.propertyUsage](../../src/main/java/org/hlrcs/service/HostPlanService.java#L364) | `rooms` | — |
| [H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93) | [H06227 HostPlanController.status](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L120)<br>[H08070 HostPlanService.accessStatus](../../src/main/java/org/hlrcs/service/HostPlanService.java#L78)<br>[H08073 HostPlanService.has](../../src/main/java/org/hlrcs/service/HostPlanService.java#L130)<br>[H08077 HostPlanService.grant](../../src/main/java/org/hlrcs/service/HostPlanService.java#L179)<br>[H08079 HostPlanService.revoke](../../src/main/java/org/hlrcs/service/HostPlanService.java#L234)<br>[H08084 HostPlanService.overview](../../src/main/java/org/hlrcs/service/HostPlanService.java#L323)<br>[H08085 HostPlanService.checkRooms](../../src/main/java/org/hlrcs/service/HostPlanService.java#L331)<br>[H08086 HostPlanService.canCreateProperty](../../src/main/java/org/hlrcs/service/HostPlanService.java#L344)<br>[H08090 HostPlanService.checkImages](../../src/main/java/org/hlrcs/service/HostPlanService.java#L382)<br>[H10289 HostPlanTransitionTests.existingHostKeepsExactlyTheThreePreviousFeatures](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L61)<br>[H10290 HostPlanTransitionTests.anOldAccountApprovedAfterTheCutoffStartsOnFree](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L69)<br>[H10291 HostPlanTransitionTests.effectiveSubscriptionReplacesTransitionRights](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L80)<br>[H10292 HostPlanTransitionTests.previousSubscriptionOrTransitionEndBringsHostBackToFree](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L91) | `host · int` | `Access` | [H08081 HostPlanService.freeAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L275)<br>[H06985 HostSubscriptionRepository.effective](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L48)<br>[H08072 HostPlanService.legacyAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L113) | `users` | `(user == null &#124;&#124; user.getStatus() != UserStatus.ACTIVE) → trả về sớm` · `(user.getRole() == UserRole.ADMIN) → trả về sớm` · `(user.getRole() != UserRole.ROOM_HOST) → trả về sớm` · `(s == null) → trả về sớm` · `(….equals(s.getPlanType())) → trả về sớm` |
| [H08072 HostPlanService.legacyAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L113) | [H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93) | `host · User` · `now · Instant` | `Access` | [H08081 HostPlanService.freeAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L275)<br>[H06973 HostApplicationRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/HostApplicationRepository.java#L31)<br>[H06983 HostSubscriptionRepository.existsByHostIdAndStartsAtLessThanEqual](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L35) | `host_applications` | `(legacyAccessUntil != null && !now.isBefore(legacyAccessUntil)) → trả về sớm` |
| [H08073 HostPlanService.has](../../src/main/java/org/hlrcs/service/HostPlanService.java#L130) | [H06053 HostPlanConfiguration.addInterceptors](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L30)<br>[H06054 HostPlanConfiguration.preHandle](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L37)<br>[H08074 HostPlanService.require](../../src/main/java/org/hlrcs/service/HostPlanService.java#L138)<br>[H08761 RoomDepositService.list](../../src/main/java/org/hlrcs/service/RoomDepositService.java#L107)<br>[H08853 RoomSheetSyncService.poll](../../src/main/java/org/hlrcs/service/RoomSheetSyncService.java#L335)<br>[H08941 SepayDepositSyncService.sync](../../src/main/java/org/hlrcs/service/SepayDepositSyncService.java#L55)<br>[H09542 DepositOutcomeTests.prepare](../../src/test/java/org/hlrcs/DepositOutcomeTests.java#L76) | `host · int` · `feature · Feature` | `boolean` | [H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93) | — | — |
| [H08074 HostPlanService.require](../../src/main/java/org/hlrcs/service/HostPlanService.java#L138) | [H06053 HostPlanConfiguration.addInterceptors](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L30)<br>[H06054 HostPlanConfiguration.preHandle](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L37)<br>[H08762 RoomDepositService.create](../../src/main/java/org/hlrcs/service/RoomDepositService.java#L129)<br>[H08854 RoomSheetSyncService.synchronize](../../src/main/java/org/hlrcs/service/RoomSheetSyncService.java#L365) | `host · int` · `feature · Feature` | `void` | [H08073 HostPlanService.has](../../src/main/java/org/hlrcs/service/HostPlanService.java#L130) | — | `(!has(host, feature)) → dừng bằng ngoại lệ` · `AppException` |
| [H08075 HostPlanService.allPlans](../../src/main/java/org/hlrcs/service/HostPlanService.java#L145) | [H06220 HostPlanController.catalog](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L42)<br>[H06223 HostPlanController.list](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L74) | — | `Object` | — | — | — |
| [H08076 HostPlanService.save](../../src/main/java/org/hlrcs/service/HostPlanService.java#L155) | [H06224 HostPlanController.create](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L84)<br>[H06226 HostPlanController.update](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L109) | `id · Long` · `input · PlanInput` | `Object` | [H08091 HostPlanService.bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L389)<br>[H08083 HostPlanService.applyFreeQuotaDefaults](../../src/main/java/org/hlrcs/service/HostPlanService.java#L312)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | `(limit != null && (limit < 1 &#124;&#124; limit > 1000000)) → dừng bằng ngoại lệ` · `(input.maxImages() != null && input.maxImages() > 10) → dừng bằng ngoại lệ` · `(….equals(input.type()) && (input.price().signum() != 0 &#124;&#124; !flags.isEmpty())) → dừng bằng ngoại lệ` · `(….equals(input.type()) && (input.price().signum() <= 0 &#124;&#124; input.durationDays() < 1)) → dừng bằng ngoại lệ` · `(id == null && ….equals(input.type())) → dừng bằng ngoại lệ` · `(id != null && !Objects.equals(p.getRevision(), input.revision())) → dừng bằng ngoại lệ` · `AppException` |
| [H08077 HostPlanService.grant](../../src/main/java/org/hlrcs/service/HostPlanService.java#L179) | [H06228 HostPlanController.grant](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L131) | `host · int` · `planId · long` · `days · Integer` · `note · String` · `startDate · LocalDate` | `Object` | [H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H08091 HostPlanService.bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L389)<br>[H06982 HostSubscriptionRepository.findByHostIdAndRevokedAtIsNull](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L28)<br>[H08495 RealtimeDeadlines.schedule](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L57)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08068 HostPlanService.planChanged](../../src/main/java/org/hlrcs/service/HostPlanService.java#L33)<br>[H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93) | `users` | `(owner.getRole() != UserRole.ROOM_HOST &#124;&#124; owner.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ` · `(!….equals(p.getType()) && (duration < 1 &#124;&#124; duration > 3650)) → dừng bằng ngoại lệ` |
| [H08078 HostPlanService.activatePurchase](../../src/main/java/org/hlrcs/service/HostPlanService.java#L196) | [H08061 HostPlanPurchaseService.recordPayment](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L300) | `purchase · HostPlanPurchase` · `now · Instant` | `HostSubscription` | [H06982 HostSubscriptionRepository.findByHostIdAndRevokedAtIsNull](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L28)<br>[H08495 RealtimeDeadlines.schedule](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L57)<br>[H08068 HostPlanService.planChanged](../../src/main/java/org/hlrcs/service/HostPlanService.java#L33) | — | — |
| [H08079 HostPlanService.revoke](../../src/main/java/org/hlrcs/service/HostPlanService.java#L234) | [H06229 HostPlanController.revoke](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L142)<br>[H10293 HostPlanTransitionTests.adminCanRevokeTransitionAccessWithoutAnExistingSubscription](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L102) | `host · int` | `Object` | [H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H08091 HostPlanService.bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L389)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93)<br>[H06982 HostSubscriptionRepository.findByHostIdAndRevokedAtIsNull](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L28)<br>[H08495 RealtimeDeadlines.schedule](../../src/main/java/org/hlrcs/service/RealtimeDeadlines.java#L57)<br>[H08068 HostPlanService.planChanged](../../src/main/java/org/hlrcs/service/HostPlanService.java#L33) | `users` | — |
| [H08080 HostPlanService.history](../../src/main/java/org/hlrcs/service/HostPlanService.java#L269) | [H06227 HostPlanController.status](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L120) | `host · int` | `Object` | [H06987 HostSubscriptionRepository.findTop50ByHostIdOrderByIdDesc](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L62) | — | — |
| [H08081 HostPlanService.freeAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L275) | [H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93)<br>[H08072 HostPlanService.legacyAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L113) | — | `Access` | [H06980 HostPlanRepository.findByCode](../../src/main/java/org/hlrcs/repository/HostPlanRepository.java#L12) | — | — |
| [H08082 HostPlanService.ensureFree](../../src/main/java/org/hlrcs/service/HostPlanService.java#L289) | [H06056 HostPlanDefaults.run](../../src/main/java/org/hlrcs/configuration/HostPlanDefaults.java#L17) | — | `void` | [H06980 HostPlanRepository.findByCode](../../src/main/java/org/hlrcs/repository/HostPlanRepository.java#L12)<br>[H08083 HostPlanService.applyFreeQuotaDefaults](../../src/main/java/org/hlrcs/service/HostPlanService.java#L312) | — | — |
| [H08083 HostPlanService.applyFreeQuotaDefaults](../../src/main/java/org/hlrcs/service/HostPlanService.java#L312) | [H08076 HostPlanService.save](../../src/main/java/org/hlrcs/service/HostPlanService.java#L155)<br>[H08082 HostPlanService.ensureFree](../../src/main/java/org/hlrcs/service/HostPlanService.java#L289) | `plan · HostPlan` | `void` | — | — | — |
| [H08084 HostPlanService.overview](../../src/main/java/org/hlrcs/service/HostPlanService.java#L323) | [H06222 HostPlanController.overview](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L64) | — | `Object` | [H07392 UserRepository.findByRoleAndStatusOrderByUserIdAsc](../../src/main/java/org/hlrcs/repository/UserRepository.java#L59)<br>[H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93)<br>[H06984 HostSubscriptionRepository.findTop500ByOrderByIdDesc](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L41) | `users` | — |
| [H08085 HostPlanService.checkRooms](../../src/main/java/org/hlrcs/service/HostPlanService.java#L331) | [H08100 HostRoomTypeService.createWithRooms](../../src/main/java/org/hlrcs/service/HostRoomTypeService.java#L107)<br>[H08121 HostRoomsService.save](../../src/main/java/org/hlrcs/service/HostRoomsService.java#L270)<br>[H08128 HostRoomsService.layout](../../src/main/java/org/hlrcs/service/HostRoomsService.java#L477) | `owner · int` · `additionalRooms · int` | `void` | [H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93)<br>[H08091 HostPlanService.bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L389) | `rooms` | `(additionalRooms == 0) → trả về sớm` · `(limit != null && rooms.countByProperty_Owner_UserId(owner) + additionalRooms > limit) → dừng bằng ngoại lệ` |
| [H08086 HostPlanService.canCreateProperty](../../src/main/java/org/hlrcs/service/HostPlanService.java#L344) | [H08087 HostPlanService.checkProperty](../../src/main/java/org/hlrcs/service/HostPlanService.java#L354)<br>[H08431 PropertyRegistrationService.eligibility](../../src/main/java/org/hlrcs/service/PropertyRegistrationService.java#L56) | `owner · int` | `boolean` | [H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93)<br>[H08088 HostPlanService.propertyUsage](../../src/main/java/org/hlrcs/service/HostPlanService.java#L364) | — | — |
| [H08087 HostPlanService.checkProperty](../../src/main/java/org/hlrcs/service/HostPlanService.java#L354) | [H08435 PropertyRegistrationService.submitInternal](../../src/main/java/org/hlrcs/service/PropertyRegistrationService.java#L111) | `owner · int` | `void` | [H08086 HostPlanService.canCreateProperty](../../src/main/java/org/hlrcs/service/HostPlanService.java#L344)<br>[H08091 HostPlanService.bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L389) | — | `(!canCreateProperty(owner)) → dừng bằng ngoại lệ` |
| [H08088 HostPlanService.propertyUsage](../../src/main/java/org/hlrcs/service/HostPlanService.java#L364) | [H08070 HostPlanService.accessStatus](../../src/main/java/org/hlrcs/service/HostPlanService.java#L78)<br>[H08086 HostPlanService.canCreateProperty](../../src/main/java/org/hlrcs/service/HostPlanService.java#L344) | `owner · int` | `long` | [H07124 PropertyRegistrationRepository.countNewPropertyReservations](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L163) | `property_registrations` · `properties` | — |
| [H08089 HostPlanService.quotaChanged](../../src/main/java/org/hlrcs/service/HostPlanService.java#L372) | [H08100 HostRoomTypeService.createWithRooms](../../src/main/java/org/hlrcs/service/HostRoomTypeService.java#L107)<br>[H08121 HostRoomsService.save](../../src/main/java/org/hlrcs/service/HostRoomsService.java#L270)<br>[H08128 HostRoomsService.layout](../../src/main/java/org/hlrcs/service/HostRoomsService.java#L477)<br>[H08132 HostRoomsService.delete](../../src/main/java/org/hlrcs/service/HostRoomsService.java#L579)<br>[H08435 PropertyRegistrationService.submitInternal](../../src/main/java/org/hlrcs/service/PropertyRegistrationService.java#L111)<br>[H09072 StaffService.review](../../src/main/java/org/hlrcs/service/StaffService.java#L180) | `owner · int` | `void` | [H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | — |
| [H08090 HostPlanService.checkImages](../../src/main/java/org/hlrcs/service/HostPlanService.java#L382) | [H08101 HostRoomTypeService.save](../../src/main/java/org/hlrcs/service/HostRoomTypeService.java#L142) | `owner · int` · `count · int` · `previous · int` | `void` | [H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93)<br>[H08091 HostPlanService.bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L389) | — | `(limit != null && count > previous && count > limit) → dừng bằng ngoại lệ` |
| [H08091 HostPlanService.bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L389) | [H08076 HostPlanService.save](../../src/main/java/org/hlrcs/service/HostPlanService.java#L155)<br>[H08077 HostPlanService.grant](../../src/main/java/org/hlrcs/service/HostPlanService.java#L179)<br>[H08079 HostPlanService.revoke](../../src/main/java/org/hlrcs/service/HostPlanService.java#L234)<br>[H08085 HostPlanService.checkRooms](../../src/main/java/org/hlrcs/service/HostPlanService.java#L331)<br>[H08087 HostPlanService.checkProperty](../../src/main/java/org/hlrcs/service/HostPlanService.java#L354)<br>[H08090 HostPlanService.checkImages](../../src/main/java/org/hlrcs/service/HostPlanService.java#L382) | `message · String` | `AppException` | — | — | — |

## [src/test/java/org/hlrcs/AdminOverviewTests.java](../../src/test/java/org/hlrcs/AdminOverviewTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09290 AdminOverviewTests.fixtures](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L57) | — | — | `void` | [H09291 AdminOverviewTests.account](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L65) | — | — |
| [H09291 AdminOverviewTests.account](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L65) | [H09290 AdminOverviewTests.fixtures](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L57)<br>[H09296 AdminOverviewTests.onlyAnActiveAdminCanChangeAnotherAccountsStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L107) | `role · UserRole` | `User` | — | `users` | — |
| [H09292 AdminOverviewTests.get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L80) | [H09293 AdminOverviewTests.adminReadEndpointsRejectGuestsOtherRolesAndInactiveAccounts](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L86)<br>[H09294 AdminOverviewTests.overviewUsesDatabaseCountsAndNeverExposesPasswordsOrRawRegistrationDetails](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L93)<br>[H09295 AdminOverviewTests.accountsSearchRoleAndPaginationReturnOnlySafeDtoFields](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L101)<br>[H09298 AdminOverviewTests.deactivationRevokesSessionsAndReactivationRequiresANewLogin](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L136)<br>[H09303 AdminOverviewTests.assignmentOverviewIsReadOnlyAndUnassignedFilterMatchesPendingOnly](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L229) | `actor · User` · `path · String` | `HttpResponse<String>` | [H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | — | — |
| [H09293 AdminOverviewTests.adminReadEndpointsRejectGuestsOtherRolesAndInactiveAccounts](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L86) | — | — | `void` | [H09292 AdminOverviewTests.get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L80) | `users` | — |
| [H09294 AdminOverviewTests.overviewUsesDatabaseCountsAndNeverExposesPasswordsOrRawRegistrationDetails](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L93) | — | — | `void` | [H09292 AdminOverviewTests.get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L80)<br>[H07390 UserRepository.countByStatus](../../src/main/java/org/hlrcs/repository/UserRepository.java#L44)<br>[H07101 PropertyRegistrationRepository.countByStatus](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L31)<br>[H07103 PropertyRegistrationRepository.countByAssignedStaffIsNullAndStatus](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L43) | `property_registrations` · `moderation_logs` · `users` · `properties` | — |
| [H09295 AdminOverviewTests.accountsSearchRoleAndPaginationReturnOnlySafeDtoFields](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L101) | — | — | `void` | [H09292 AdminOverviewTests.get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L80) | — | — |
| [H09296 AdminOverviewTests.onlyAnActiveAdminCanChangeAnotherAccountsStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L107) | — | — | `void` | [H09299 AdminOverviewTests.changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L188)<br>[H09291 AdminOverviewTests.account](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L65) | `users` | — |
| [H09297 AdminOverviewTests.activatingAnExistingInactiveAccountDoesNotRestoreItsOldSession](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L127) | — | — | `void` | [H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59)<br>[H09299 AdminOverviewTests.changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L188)<br>[H09301 AdminOverviewTests.profile](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L213) | `users` | — |
| [H09298 AdminOverviewTests.deactivationRevokesSessionsAndReactivationRequiresANewLogin](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L136) | — | — | `void` | [H09300 AdminOverviewTests.login](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L201)<br>[H09301 AdminOverviewTests.profile](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L213)<br>[H09299 AdminOverviewTests.changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L188)<br>[H09292 AdminOverviewTests.get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L80)<br>[H07017 ModerationLogRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L38)<br>[H07015 ModerationLogRepository.findVisibleForVerificationStaff](../../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L22) | `users` · `moderation_logs` | — |
| [H09299 AdminOverviewTests.changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L188) | [H09296 AdminOverviewTests.onlyAnActiveAdminCanChangeAnotherAccountsStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L107)<br>[H09297 AdminOverviewTests.activatingAnExistingInactiveAccountDoesNotRestoreItsOldSession](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L127)<br>[H09298 AdminOverviewTests.deactivationRevokesSessionsAndReactivationRequiresANewLogin](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L136) | `actor · User` · `userId · int` · `body · String` | `HttpResponse<String>` | [H09302 AdminOverviewTests.request](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L224)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | — | — |
| [H09300 AdminOverviewTests.login](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L201) | [H09298 AdminOverviewTests.deactivationRevokesSessionsAndReactivationRequiresANewLogin](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L136)<br>[H09304 AdminOverviewTests.adminProvisionsEmailStaffAndTemporarySessionOnlyPermitsPasswordChange](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L238) | `user · User` · `password · String` | `HttpResponse<String>` | [H09302 AdminOverviewTests.request](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L224) | — | — |
| [H09301 AdminOverviewTests.profile](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L213) | [H09297 AdminOverviewTests.activatingAnExistingInactiveAccountDoesNotRestoreItsOldSession](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L127)<br>[H09298 AdminOverviewTests.deactivationRevokesSessionsAndReactivationRequiresANewLogin](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L136)<br>[H09304 AdminOverviewTests.adminProvisionsEmailStaffAndTemporarySessionOnlyPermitsPasswordChange](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L238) | `token · String` | `HttpResponse<String>` | [H09302 AdminOverviewTests.request](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L224) | — | — |
| [H09302 AdminOverviewTests.request](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L224) | [H09299 AdminOverviewTests.changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L188)<br>[H09300 AdminOverviewTests.login](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L201)<br>[H09301 AdminOverviewTests.profile](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L213)<br>[H09307 AdminOverviewTests.send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L342) | `path · String` | `HttpRequest.Builder` | — | — | — |
| [H09303 AdminOverviewTests.assignmentOverviewIsReadOnlyAndUnassignedFilterMatchesPendingOnly](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L229) | — | — | `void` | [H09292 AdminOverviewTests.get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L80) | `property_registrations` | — |
| [H09304 AdminOverviewTests.adminProvisionsEmailStaffAndTemporarySessionOnlyPermitsPasswordChange](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L238) | — | — | `void` | [H09306 AdminOverviewTests.createStaff](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L332)<br>[H07395 UserRepository.findByEmail](../../src/main/java/org/hlrcs/repository/UserRepository.java#L85)<br>[H07017 ModerationLogRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L38)<br>[H09300 AdminOverviewTests.login](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L201)<br>[H09301 AdminOverviewTests.profile](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L213)<br>[H09307 AdminOverviewTests.send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L342) | `users` · `moderation_logs` | — |
| [H09305 AdminOverviewTests.phoneStaffUsesSmsAndEmailDeliveryFailureRollsBackAccountAndAudit](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L302) | — | — | `void` | [H07958 EsmsSmsClient.send](../../src/main/java/org/hlrcs/service/EsmsSmsClient.java#L73)<br>[H07960 EsmsSmsClient.send](../../src/main/java/org/hlrcs/service/EsmsSmsClient.java#L101)<br>[H09306 AdminOverviewTests.createStaff](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L332)<br>[H09307 AdminOverviewTests.send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L342)<br>[H07400 UserRepository.existsByEmail](../../src/main/java/org/hlrcs/repository/UserRepository.java#L125) | `moderation_logs` · `users` | — |
| [H09306 AdminOverviewTests.createStaff](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L332) | [H09304 AdminOverviewTests.adminProvisionsEmailStaffAndTemporarySessionOnlyPermitsPasswordChange](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L238)<br>[H09305 AdminOverviewTests.phoneStaffUsesSmsAndEmailDeliveryFailureRollsBackAccountAndAudit](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L302) | `actor · User` · `payload · Map<String, String>` | `HttpResponse<String>` | [H09307 AdminOverviewTests.send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L342)<br>[H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | — | — |
| [H09307 AdminOverviewTests.send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L342) | [H09304 AdminOverviewTests.adminProvisionsEmailStaffAndTemporarySessionOnlyPermitsPasswordChange](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L238)<br>[H09305 AdminOverviewTests.phoneStaffUsesSmsAndEmailDeliveryFailureRollsBackAccountAndAudit](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L302)<br>[H09306 AdminOverviewTests.createStaff](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L332) | `method · String` · `path · String` · `token · String` · `body · Map<String, String>` | `HttpResponse<String>` | [H09302 AdminOverviewTests.request](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L224) | — | — |

## [src/test/java/org/hlrcs/HostDashboardTests.java](../../src/test/java/org/hlrcs/HostDashboardTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09622 HostDashboardTests.publishRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L41) | [H09629 HostDashboardTests.roomPublicationRequiresExplicitSelectionAndProtectsEveryPublicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L132) | `jwt · String` · `propertyId · Integer` · `ids · java.util.List<Integer>` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09623 HostDashboardTests.updateRoomVisibility](../../src/test/java/org/hlrcs/HostDashboardTests.java#L52) | [H09630 HostDashboardTests.roomVisibilityUpdatesOnlySelectedRoomsAndPreservesRentalContracts](../../src/test/java/org/hlrcs/HostDashboardTests.java#L161) | `jwt · String` · `body · Map<String, ?>` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09624 HostDashboardTests.createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L65) | [H09628 HostDashboardTests.multiFloorLayoutCreatesMixedTypesAtomicallyPrivateAndRejectsForeignTypesAndRetries](../../src/test/java/org/hlrcs/HostDashboardTests.java#L108)<br>[H09698 HostDashboardTests.freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1473)<br>[H09706 HostDashboardTests.simultaneousRoomCreationCannotDuplicateAndLinkedTypeCannotBeDeleted](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1658) | `jwt · String` · `propertyId · Integer` · `rows · java.util.List<Map<String, Object>>` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09625 HostDashboardTests.mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L76) | [H09628 HostDashboardTests.multiFloorLayoutCreatesMixedTypesAtomicallyPrivateAndRejectsForeignTypesAndRetries](../../src/test/java/org/hlrcs/HostDashboardTests.java#L108)<br>[H09690 HostDashboardTests.unifiedRoomSetupRollsBackTypesAndImagesOnRoomConflict](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1322)<br>[H09698 HostDashboardTests.freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1473)<br>[H09706 HostDashboardTests.simultaneousRoomCreationCannotDuplicateAndLinkedTypeCannotBeDeleted](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1658) | `type · Integer` · `number · String` · `floor · String` | `Map<String, Object>` | — | — | — |
| [H09626 HostDashboardTests.vietmapLocationEndpointsAreAuthenticatedRoleScopedAndFailClosedWithoutKey](../../src/test/java/org/hlrcs/HostDashboardTests.java#L78) | — | — | `void` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619) | — | — |
| [H09627 HostDashboardTests.onboardingMobileLocationReturnsAnAddressQueryForAnAuthenticatedApplicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L91) | — | — | `void` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619) | — | — |
| [H09628 HostDashboardTests.multiFloorLayoutCreatesMixedTypesAtomicallyPrivateAndRejectsForeignTypesAndRetries](../../src/test/java/org/hlrcs/HostDashboardTests.java#L108) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09625 HostDashboardTests.mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L76)<br>[H09624 HostDashboardTests.createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L65)<br>[H07292 RoomRepository.countByProperty_PropertyId](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L215) | `property_registrations` · `properties` · `room_types` · `rooms` | — |
| [H09629 HostDashboardTests.roomPublicationRequiresExplicitSelectionAndProtectsEveryPublicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L132) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09645 HostDashboardTests.publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L518)<br>[H09622 HostDashboardTests.publishRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L41)<br>[H07292 RoomRepository.countByProperty_PropertyId](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L215) | `property_registrations` · `properties` · `room_types` · `rooms` | — |
| [H09630 HostDashboardTests.roomVisibilityUpdatesOnlySelectedRoomsAndPreservesRentalContracts](../../src/test/java/org/hlrcs/HostDashboardTests.java#L161) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09623 HostDashboardTests.updateRoomVisibility](../../src/test/java/org/hlrcs/HostDashboardTests.java#L52)<br>[H09645 HostDashboardTests.publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L518) | `property_registrations` · `properties` · `room_types` · `rooms` · `rental_contracts` | — |
| [H09631 HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel](../../src/test/java/org/hlrcs/HostDashboardTests.java#L228) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H09638 HostDashboardTests.assignFixture](../../src/test/java/org/hlrcs/HostDashboardTests.java#L380)<br>[H09652 HostDashboardTests.staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L650)<br>[H09653 HostDashboardTests.staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L662)<br>[H09639 HostDashboardTests.propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L393)<br>[H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09632 HostDashboardTests.onboardingConcurrentSubmissionsCreateOneCombinedDossier](../../src/test/java/org/hlrcs/HostDashboardTests.java#L245) | — | — | `void` | [H09722 HostDashboardTests.applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1886)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09635 HostDashboardTests.onboardingSubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L278)<br>[H09727 HostDashboardTests.hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1934)<br>[H07123 PropertyRegistrationRepository.findByUser_UserIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L156) | `property_registrations` | `RuntimeException` |
| [H09633 HostDashboardTests.roomTypeDescriptionEndpointRequiresValidRoomFacts](../../src/test/java/org/hlrcs/HostDashboardTests.java#L253) | — | — | `void` | [H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09634 HostDashboardTests.onboardingGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L268) | [H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09637 HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L335) | `jwt · String` · `path · String` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09635 HostDashboardTests.onboardingSubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L278) | [H09632 HostDashboardTests.onboardingConcurrentSubmissionsCreateOneCombinedDossier](../../src/test/java/org/hlrcs/HostDashboardTests.java#L245)<br>[H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09637 HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L335) | `jwt · String` · `account · Map<String, Object>` · `validOwnership · boolean` | `HttpResponse<String>` | [H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09723 HostDashboardTests.identitySample](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1893)<br>[H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292) | — | — | `void` | [H09722 HostDashboardTests.applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1886)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09635 HostDashboardTests.onboardingSubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L278)<br>[H09727 HostDashboardTests.hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1934)<br>[H07148 PropertyRepository.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L107)<br>[H06973 HostApplicationRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/HostApplicationRepository.java#L31)<br>[H09721 HostDashboardTests.hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1876)<br>[H09674 HostDashboardTests.dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1061)<br>[H09634 HostDashboardTests.onboardingGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L268)<br>[H09642 HostDashboardTests.retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L430)<br>[H09638 HostDashboardTests.assignFixture](../../src/test/java/org/hlrcs/HostDashboardTests.java#L380)<br>[H09652 HostDashboardTests.staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L650)<br>[H09653 HostDashboardTests.staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L662) … | `property_registrations` · `users` · `properties` · `host_applications` | — |
| [H09637 HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L335) | — | — | `void` | [H09722 HostDashboardTests.applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1886)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09635 HostDashboardTests.onboardingSubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L278)<br>[H09727 HostDashboardTests.hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1934)<br>[H06973 HostApplicationRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/HostApplicationRepository.java#L31)<br>[H07123 PropertyRegistrationRepository.findByUser_UserIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L156)<br>[H09653 HostDashboardTests.staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L662)<br>[H09634 HostDashboardTests.onboardingGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L268)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09642 HostDashboardTests.retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L430)<br>[H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643)<br>[H07148 PropertyRepository.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L107) | `host_applications` · `property_registrations` · `users` · `properties` | — |
| [H09638 HostDashboardTests.assignFixture](../../src/test/java/org/hlrcs/HostDashboardTests.java#L380) | [H09631 HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel](../../src/test/java/org/hlrcs/HostDashboardTests.java#L228)<br>[H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09641 HostDashboardTests.scopedSupplement](../../src/test/java/org/hlrcs/HostDashboardTests.java#L419)<br>[H09653 HostDashboardTests.staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L662)<br>[H09654 HostDashboardTests.staffDashboardAndDetailReadTheFullSubmittedRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L669)<br>[H09732 HostDashboardTests.customQuietHoursAndInlineFieldNotesPersistAcrossRegistrationHostDetailAndEditSnapshot](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2007) | `token · String` · `id · int` | `void` | [H07395 UserRepository.findByEmail](../../src/main/java/org/hlrcs/repository/UserRepository.java#L85)<br>[H07444 JwtTokenProvider.getUsernameFromJWT](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L80)<br>[H07955 DevelopmentVerificationAssignments.apply](../../src/main/java/org/hlrcs/service/DevelopmentVerificationAssignments.java#L45) | `users` · `property_registrations` | — |
| [H09639 HostDashboardTests.propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L393) | [H09631 HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel](../../src/test/java/org/hlrcs/HostDashboardTests.java#L228)<br>[H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09643 HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L433)<br>[H09644 HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L463)<br>[H09646 HostDashboardTests.replacingIdentityEvidenceTriggersReverificationWithoutChangingAddress](../../src/test/java/org/hlrcs/HostDashboardTests.java#L522)<br>[H09647 HostDashboardTests.approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L540)<br>[H09732 HostDashboardTests.customQuietHoursAndInlineFieldNotesPersistAcrossRegistrationHostDetailAndEditSnapshot](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2007) | `token · String` · `id · int` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09640 HostDashboardTests.resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L404) | [H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09643 HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L433)<br>[H09644 HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L463)<br>[H09646 HostDashboardTests.replacingIdentityEvidenceTriggersReverificationWithoutChangingAddress](../../src/test/java/org/hlrcs/HostDashboardTests.java#L522)<br>[H09647 HostDashboardTests.approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L540) | `token · String` · `id · int` · `version · String` · `fields · Map<String, Object>` · `retained · java.util.List<Integer>` · `document · String` · `content · String` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09641 HostDashboardTests.scopedSupplement](../../src/test/java/org/hlrcs/HostDashboardTests.java#L419) | [H09643 HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L433)<br>[H09644 HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L463)<br>[H09647 HostDashboardTests.approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L540) | `staff · String` · `id · int` · `fields · java.util.List<String>` | `HttpResponse<String>` | [H09638 HostDashboardTests.assignFixture](../../src/test/java/org/hlrcs/HostDashboardTests.java#L380)<br>[H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | `property_registrations` | — |
| [H09642 HostDashboardTests.retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L430) | [H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09637 HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L335)<br>[H09643 HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L433)<br>[H09644 HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L463)<br>[H09646 HostDashboardTests.replacingIdentityEvidenceTriggersReverificationWithoutChangingAddress](../../src/test/java/org/hlrcs/HostDashboardTests.java#L522)<br>[H09647 HostDashboardTests.approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L540) | `id · int` | `java.util.List<Integer>` | [H07056 PropertyDocumentRepository.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/main/java/org/hlrcs/repository/PropertyDocumentRepository.java#L61) | `property_documents` | — |
| [H09643 HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L433) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09639 HostDashboardTests.propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L393)<br>[H09641 HostDashboardTests.scopedSupplement](../../src/test/java/org/hlrcs/HostDashboardTests.java#L419)<br>[H09640 HostDashboardTests.resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L404)<br>[H09642 HostDashboardTests.retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L430)<br>[H07060 PropertyDocumentRepository.countByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/PropertyDocumentRepository.java#L92)<br>[H07395 UserRepository.findByEmail](../../src/main/java/org/hlrcs/repository/UserRepository.java#L85)<br>[H07444 JwtTokenProvider.getUsernameFromJWT](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L80)<br>[H09652 HostDashboardTests.staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L650)<br>[H07056 PropertyDocumentRepository.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/main/java/org/hlrcs/repository/PropertyDocumentRepository.java#L61) … | `property_registrations` · `property_documents` · `users` · `properties` | — |
| [H09644 HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L463) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H09653 HostDashboardTests.staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L662)<br>[H07148 PropertyRepository.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L107)<br>[H09642 HostDashboardTests.retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L430)<br>[H09645 HostDashboardTests.publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L518)<br>[H09639 HostDashboardTests.propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L393)<br>[H09640 HostDashboardTests.resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L404)<br>[H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643)<br>[H09658 HostDashboardTests.propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L787)<br>[H09652 HostDashboardTests.staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L650) … | `properties` · `room_types` · `rooms` · `room_type_images` · `wishlists` | — |
| [H09645 HostDashboardTests.publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L518) | [H09629 HostDashboardTests.roomPublicationRequiresExplicitSelectionAndProtectsEveryPublicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L132)<br>[H09630 HostDashboardTests.roomVisibilityUpdatesOnlySelectedRoomsAndPreservesRentalContracts](../../src/test/java/org/hlrcs/HostDashboardTests.java#L161)<br>[H09644 HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L463) | `path · String` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09646 HostDashboardTests.replacingIdentityEvidenceTriggersReverificationWithoutChangingAddress](../../src/test/java/org/hlrcs/HostDashboardTests.java#L522) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H09653 HostDashboardTests.staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L662)<br>[H09639 HostDashboardTests.propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L393)<br>[H09640 HostDashboardTests.resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L404)<br>[H09642 HostDashboardTests.retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L430)<br>[H07148 PropertyRepository.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L107) | `properties` | — |
| [H09647 HostDashboardTests.approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L540) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09653 HostDashboardTests.staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L662)<br>[H07148 PropertyRepository.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L107)<br>[H09639 HostDashboardTests.propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L393)<br>[H09640 HostDashboardTests.resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L404)<br>[H09642 HostDashboardTests.retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L430)<br>[H09652 HostDashboardTests.staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L650)<br>[H09658 HostDashboardTests.propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L787)<br>[H09641 HostDashboardTests.scopedSupplement](../../src/test/java/org/hlrcs/HostDashboardTests.java#L419)<br>[H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | `properties` · `room_types` · `rooms` · `property_registrations` | `RuntimeException` |
| [H09648 HostDashboardTests.publicHomeOnlyExposesPublishedPropertiesAndListingPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L574) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | `property_registrations` · `properties` · `room_types` · `rooms` · `property_documents` | — |
| [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619) | [H09626 HostDashboardTests.vietmapLocationEndpointsAreAuthenticatedRoleScopedAndFailClosedWithoutKey](../../src/test/java/org/hlrcs/HostDashboardTests.java#L78)<br>[H09627 HostDashboardTests.onboardingMobileLocationReturnsAnAddressQueryForAnAuthenticatedApplicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L91)<br>[H09628 HostDashboardTests.multiFloorLayoutCreatesMixedTypesAtomicallyPrivateAndRejectsForeignTypesAndRetries](../../src/test/java/org/hlrcs/HostDashboardTests.java#L108)<br>[H09629 HostDashboardTests.roomPublicationRequiresExplicitSelectionAndProtectsEveryPublicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L132)<br>[H09630 HostDashboardTests.roomVisibilityUpdatesOnlySelectedRoomsAndPreservesRentalContracts](../../src/test/java/org/hlrcs/HostDashboardTests.java#L161)<br>[H09631 HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel](../../src/test/java/org/hlrcs/HostDashboardTests.java#L228)<br>[H09633 HostDashboardTests.roomTypeDescriptionEndpointRequiresValidRoomFacts](../../src/test/java/org/hlrcs/HostDashboardTests.java#L253)<br>[H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09637 HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L335)<br>[H09643 HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L433)<br>[H09644 HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L463)<br>[H09646 HostDashboardTests.replacingIdentityEvidenceTriggersReverificationWithoutChangingAddress](../../src/test/java/org/hlrcs/HostDashboardTests.java#L522)<br>[H09647 HostDashboardTests.approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L540)<br>[H09648 HostDashboardTests.publicHomeOnlyExposesPublishedPropertiesAndListingPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L574) … | `role · UserRole` | `User` | — | `users` | — |
| [H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630) | [H09626 HostDashboardTests.vietmapLocationEndpointsAreAuthenticatedRoleScopedAndFailClosedWithoutKey](../../src/test/java/org/hlrcs/HostDashboardTests.java#L78)<br>[H09627 HostDashboardTests.onboardingMobileLocationReturnsAnAddressQueryForAnAuthenticatedApplicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L91)<br>[H09628 HostDashboardTests.multiFloorLayoutCreatesMixedTypesAtomicallyPrivateAndRejectsForeignTypesAndRetries](../../src/test/java/org/hlrcs/HostDashboardTests.java#L108)<br>[H09629 HostDashboardTests.roomPublicationRequiresExplicitSelectionAndProtectsEveryPublicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L132)<br>[H09630 HostDashboardTests.roomVisibilityUpdatesOnlySelectedRoomsAndPreservesRentalContracts](../../src/test/java/org/hlrcs/HostDashboardTests.java#L161)<br>[H09631 HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel](../../src/test/java/org/hlrcs/HostDashboardTests.java#L228)<br>[H09632 HostDashboardTests.onboardingConcurrentSubmissionsCreateOneCombinedDossier](../../src/test/java/org/hlrcs/HostDashboardTests.java#L245)<br>[H09633 HostDashboardTests.roomTypeDescriptionEndpointRequiresValidRoomFacts](../../src/test/java/org/hlrcs/HostDashboardTests.java#L253)<br>[H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09637 HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L335)<br>[H09643 HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L433)<br>[H09644 HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L463)<br>[H09646 HostDashboardTests.replacingIdentityEvidenceTriggersReverificationWithoutChangingAddress](../../src/test/java/org/hlrcs/HostDashboardTests.java#L522)<br>[H09647 HostDashboardTests.approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L540) … | `user · User` | `String` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | [H09622 HostDashboardTests.publishRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L41)<br>[H09623 HostDashboardTests.updateRoomVisibility](../../src/test/java/org/hlrcs/HostDashboardTests.java#L52)<br>[H09624 HostDashboardTests.createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L65)<br>[H09626 HostDashboardTests.vietmapLocationEndpointsAreAuthenticatedRoleScopedAndFailClosedWithoutKey](../../src/test/java/org/hlrcs/HostDashboardTests.java#L78)<br>[H09627 HostDashboardTests.onboardingMobileLocationReturnsAnAddressQueryForAnAuthenticatedApplicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L91)<br>[H09631 HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel](../../src/test/java/org/hlrcs/HostDashboardTests.java#L228)<br>[H09633 HostDashboardTests.roomTypeDescriptionEndpointRequiresValidRoomFacts](../../src/test/java/org/hlrcs/HostDashboardTests.java#L253)<br>[H09634 HostDashboardTests.onboardingGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L268)<br>[H09635 HostDashboardTests.onboardingSubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L278)<br>[H09637 HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L335)<br>[H09639 HostDashboardTests.propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L393)<br>[H09640 HostDashboardTests.resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L404)<br>[H09641 HostDashboardTests.scopedSupplement](../../src/test/java/org/hlrcs/HostDashboardTests.java#L419)<br>[H09644 HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L463) … | `path · String` | `URI` | — | — | — |
| [H09652 HostDashboardTests.staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L650) | [H09631 HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel](../../src/test/java/org/hlrcs/HostDashboardTests.java#L228)<br>[H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09643 HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L433)<br>[H09644 HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L463)<br>[H09647 HostDashboardTests.approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L540)<br>[H09654 HostDashboardTests.staffDashboardAndDetailReadTheFullSubmittedRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L669) | `token · String` · `path · String` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09653 HostDashboardTests.staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L662) | [H09631 HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel](../../src/test/java/org/hlrcs/HostDashboardTests.java#L228)<br>[H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09637 HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L335)<br>[H09643 HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L433)<br>[H09644 HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L463)<br>[H09646 HostDashboardTests.replacingIdentityEvidenceTriggersReverificationWithoutChangingAddress](../../src/test/java/org/hlrcs/HostDashboardTests.java#L522)<br>[H09647 HostDashboardTests.approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L540)<br>[H09655 HostDashboardTests.approvingRegistrationKeepsPropertyPrivateUntilRoomsAreSelected](../../src/test/java/org/hlrcs/HostDashboardTests.java#L712)<br>[H09656 HostDashboardTests.rejectionRequiresReasonAndDoesNotPublishProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L733)<br>[H09657 HostDashboardTests.supplementRequestIsValidatedPersistedAndVisibleOnlyToItsOwner](../../src/test/java/org/hlrcs/HostDashboardTests.java#L749)<br>[H09671 HostDashboardTests.registrationPermissionsAndFreePropertyQuotaAreEnforced](../../src/test/java/org/hlrcs/HostDashboardTests.java#L994)<br>[H09682 HostDashboardTests.ownerCanRegisterAndApproveMultiplePropertiesWithoutMixingTheirRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1163) | `token · String` · `id · int` · `decision · String` · `note · String` | `HttpResponse<String>` | [H09638 HostDashboardTests.assignFixture](../../src/test/java/org/hlrcs/HostDashboardTests.java#L380)<br>[H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | `property_registrations` | — |
| [H09654 HostDashboardTests.staffDashboardAndDetailReadTheFullSubmittedRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L669) | — | — | `void` | [H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09638 HostDashboardTests.assignFixture](../../src/test/java/org/hlrcs/HostDashboardTests.java#L380)<br>[H09652 HostDashboardTests.staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L650) | — | — |
| [H09655 HostDashboardTests.approvingRegistrationKeepsPropertyPrivateUntilRoomsAreSelected](../../src/test/java/org/hlrcs/HostDashboardTests.java#L712) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09653 HostDashboardTests.staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L662)<br>[H07148 PropertyRepository.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L107)<br>[H09658 HostDashboardTests.propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L787)<br>[H07017 ModerationLogRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L38) | `property_registrations` · `properties` · `moderation_logs` | `RuntimeException` |
| [H09656 HostDashboardTests.rejectionRequiresReasonAndDoesNotPublishProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L733) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09653 HostDashboardTests.staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L662)<br>[H07148 PropertyRepository.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L107)<br>[H09658 HostDashboardTests.propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L787) | `property_registrations` · `properties` | — |
| [H09657 HostDashboardTests.supplementRequestIsValidatedPersistedAndVisibleOnlyToItsOwner](../../src/test/java/org/hlrcs/HostDashboardTests.java#L749) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09653 HostDashboardTests.staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L662)<br>[H07148 PropertyRepository.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L107)<br>[H09658 HostDashboardTests.propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L787)<br>[H09665 HostDashboardTests.currentRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L913)<br>[H07017 ModerationLogRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L38) | `property_registrations` · `properties` · `moderation_logs` | — |
| [H09658 HostDashboardTests.propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L787) | [H09644 HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L463)<br>[H09647 HostDashboardTests.approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L540)<br>[H09655 HostDashboardTests.approvingRegistrationKeepsPropertyPrivateUntilRoomsAreSelected](../../src/test/java/org/hlrcs/HostDashboardTests.java#L712)<br>[H09656 HostDashboardTests.rejectionRequiresReasonAndDoesNotPublishProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L733)<br>[H09657 HostDashboardTests.supplementRequestIsValidatedPersistedAndVisibleOnlyToItsOwner](../../src/test/java/org/hlrcs/HostDashboardTests.java#L749)<br>[H09659 HostDashboardTests.propertyDetailEmptyAndPermissionsAreReal](../../src/test/java/org/hlrcs/HostDashboardTests.java#L793)<br>[H09660 HostDashboardTests.pendingPropertyRetainsFullInformationAndPhotosStayOwnerPrivate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L804)<br>[H09661 HostDashboardTests.activeApprovedPropertyWithoutPublicRoomsRemainsPrivate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L835)<br>[H09682 HostDashboardTests.ownerCanRegisterAndApproveMultiplePropertiesWithoutMixingTheirRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1163)<br>[H09704 HostDashboardTests.roomsUseExistingOwnedTypeAndInheritedValuesSurviveReload](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1596)<br>[H09732 HostDashboardTests.customQuietHoursAndInlineFieldNotesPersistAcrossRegistrationHostDetailAndEditSnapshot](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2007) | `token · String` · `query · String` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09659 HostDashboardTests.propertyDetailEmptyAndPermissionsAreReal](../../src/test/java/org/hlrcs/HostDashboardTests.java#L793) | — | — | `void` | [H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09658 HostDashboardTests.propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L787) | — | — |
| [H09660 HostDashboardTests.pendingPropertyRetainsFullInformationAndPhotosStayOwnerPrivate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L804) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09658 HostDashboardTests.propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L787)<br>[H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09661 HostDashboardTests.activeApprovedPropertyWithoutPublicRoomsRemainsPrivate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L835) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09658 HostDashboardTests.propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L787) | `property_registrations` · `properties` · `room_types` | — |
| [H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863) | [H09628 HostDashboardTests.multiFloorLayoutCreatesMixedTypesAtomicallyPrivateAndRejectsForeignTypesAndRetries](../../src/test/java/org/hlrcs/HostDashboardTests.java#L108)<br>[H09629 HostDashboardTests.roomPublicationRequiresExplicitSelectionAndProtectsEveryPublicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L132)<br>[H09630 HostDashboardTests.roomVisibilityUpdatesOnlySelectedRoomsAndPreservesRentalContracts](../../src/test/java/org/hlrcs/HostDashboardTests.java#L161)<br>[H09631 HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel](../../src/test/java/org/hlrcs/HostDashboardTests.java#L228)<br>[H09635 HostDashboardTests.onboardingSubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L278)<br>[H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09637 HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L335)<br>[H09643 HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L433)<br>[H09644 HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L463)<br>[H09646 HostDashboardTests.replacingIdentityEvidenceTriggersReverificationWithoutChangingAddress](../../src/test/java/org/hlrcs/HostDashboardTests.java#L522)<br>[H09647 HostDashboardTests.approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L540)<br>[H09648 HostDashboardTests.publicHomeOnlyExposesPublishedPropertiesAndListingPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L574)<br>[H09654 HostDashboardTests.staffDashboardAndDetailReadTheFullSubmittedRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L669)<br>[H09655 HostDashboardTests.approvingRegistrationKeepsPropertyPrivateUntilRoomsAreSelected](../../src/test/java/org/hlrcs/HostDashboardTests.java#L712) … | — | `Map<String, Object>` | — | — | — |
| [H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879) | [H09631 HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel](../../src/test/java/org/hlrcs/HostDashboardTests.java#L228)<br>[H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09643 HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L433)<br>[H09644 HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L463)<br>[H09646 HostDashboardTests.replacingIdentityEvidenceTriggersReverificationWithoutChangingAddress](../../src/test/java/org/hlrcs/HostDashboardTests.java#L522)<br>[H09647 HostDashboardTests.approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L540)<br>[H09654 HostDashboardTests.staffDashboardAndDetailReadTheFullSubmittedRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L669)<br>[H09655 HostDashboardTests.approvingRegistrationKeepsPropertyPrivateUntilRoomsAreSelected](../../src/test/java/org/hlrcs/HostDashboardTests.java#L712)<br>[H09656 HostDashboardTests.rejectionRequiresReasonAndDoesNotPublishProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L733)<br>[H09657 HostDashboardTests.supplementRequestIsValidatedPersistedAndVisibleOnlyToItsOwner](../../src/test/java/org/hlrcs/HostDashboardTests.java#L749)<br>[H09660 HostDashboardTests.pendingPropertyRetainsFullInformationAndPhotosStayOwnerPrivate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L804)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09666 HostDashboardTests.pcccIsRequiredAndNewCommonFacilitiesAndRulesArePersisted](../../src/test/java/org/hlrcs/HostDashboardTests.java#L920)<br>[H09667 HostDashboardTests.submittedRegistrationPersistsPendingAndPrivateAttachments](../../src/test/java/org/hlrcs/HostDashboardTests.java#L938) … | `token · String` · `details · Map<String, Object>` · `includeDocuments · boolean` · `invalidPhoto · boolean` | `HttpResponse<String>` | [H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889) | — | — |
| [H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889) | [H09631 HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel](../../src/test/java/org/hlrcs/HostDashboardTests.java#L228)<br>[H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09643 HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L433)<br>[H09644 HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L463)<br>[H09646 HostDashboardTests.replacingIdentityEvidenceTriggersReverificationWithoutChangingAddress](../../src/test/java/org/hlrcs/HostDashboardTests.java#L522)<br>[H09647 HostDashboardTests.approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L540)<br>[H09654 HostDashboardTests.staffDashboardAndDetailReadTheFullSubmittedRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L669)<br>[H09655 HostDashboardTests.approvingRegistrationKeepsPropertyPrivateUntilRoomsAreSelected](../../src/test/java/org/hlrcs/HostDashboardTests.java#L712)<br>[H09656 HostDashboardTests.rejectionRequiresReasonAndDoesNotPublishProperty](../../src/test/java/org/hlrcs/HostDashboardTests.java#L733)<br>[H09657 HostDashboardTests.supplementRequestIsValidatedPersistedAndVisibleOnlyToItsOwner](../../src/test/java/org/hlrcs/HostDashboardTests.java#L749)<br>[H09660 HostDashboardTests.pendingPropertyRetainsFullInformationAndPhotosStayOwnerPrivate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L804)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09666 HostDashboardTests.pcccIsRequiredAndNewCommonFacilitiesAndRulesArePersisted](../../src/test/java/org/hlrcs/HostDashboardTests.java#L920)<br>[H09667 HostDashboardTests.submittedRegistrationPersistsPendingAndPrivateAttachments](../../src/test/java/org/hlrcs/HostDashboardTests.java#L938) … | `token · String` · `details · Map<String, Object>` · `includeDocuments · boolean` · `invalidPhoto · boolean` · `includeFireSafety · boolean` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | `(part.equals(…) && !includeFireSafety) → bỏ qua lượt này` |
| [H09665 HostDashboardTests.currentRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L913) | [H09657 HostDashboardTests.supplementRequestIsValidatedPersistedAndVisibleOnlyToItsOwner](../../src/test/java/org/hlrcs/HostDashboardTests.java#L749)<br>[H09667 HostDashboardTests.submittedRegistrationPersistsPendingAndPrivateAttachments](../../src/test/java/org/hlrcs/HostDashboardTests.java#L938)<br>[H09671 HostDashboardTests.registrationPermissionsAndFreePropertyQuotaAreEnforced](../../src/test/java/org/hlrcs/HostDashboardTests.java#L994)<br>[H09682 HostDashboardTests.ownerCanRegisterAndApproveMultiplePropertiesWithoutMixingTheirRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1163) | `token · String` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09666 HostDashboardTests.pcccIsRequiredAndNewCommonFacilitiesAndRulesArePersisted](../../src/test/java/org/hlrcs/HostDashboardTests.java#L920) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H07123 PropertyRegistrationRepository.findByUser_UserIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L156)<br>[H07057 PropertyDocumentRepository.existsByRegistration_RegistrationIdAndDocumentTypeAndFileContentIsNotNull](../../src/main/java/org/hlrcs/repository/PropertyDocumentRepository.java#L69) | `property_registrations` · `property_documents` | — |
| [H09667 HostDashboardTests.submittedRegistrationPersistsPendingAndPrivateAttachments](../../src/test/java/org/hlrcs/HostDashboardTests.java#L938) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H07060 PropertyDocumentRepository.countByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/PropertyDocumentRepository.java#L92)<br>[H09665 HostDashboardTests.currentRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L913)<br>[H09674 HostDashboardTests.dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1061)<br>[H07148 PropertyRepository.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L107) | `property_documents` · `property_registrations` · `properties` | — |
| [H09668 HostDashboardTests.registrationAcceptsMissingMapCoordinatesWithoutInventingMapLink](../../src/test/java/org/hlrcs/HostDashboardTests.java#L956) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H07123 PropertyRegistrationRepository.findByUser_UserIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L156) | `property_registrations` | — |
| [H09669 HostDashboardTests.optionalCoordinatesRejectPartialPairsAndInvalidNumbersWithoutSaving](../../src/test/java/org/hlrcs/HostDashboardTests.java#L970) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H07123 PropertyRegistrationRepository.findByUser_UserIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L156) | `property_registrations` | — |
| [H09670 HostDashboardTests.failedRegistrationDoesNotPersistAnything](../../src/test/java/org/hlrcs/HostDashboardTests.java#L979) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H07127 PropertyRegistrationRepository.countByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L189) | `property_registrations` | — |
| [H09671 HostDashboardTests.registrationPermissionsAndFreePropertyQuotaAreEnforced](../../src/test/java/org/hlrcs/HostDashboardTests.java#L994) | — | — | `void` | [H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09665 HostDashboardTests.currentRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L913)<br>[H09672 HostDashboardTests.assignQuotaPlan](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1027)<br>[H09678 HostDashboardTests.hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1117)<br>[H07127 PropertyRegistrationRepository.countByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L189)<br>[H09653 HostDashboardTests.staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L662) | `property_registrations` | — |
| [H09672 HostDashboardTests.assignQuotaPlan](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1027) | [H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09671 HostDashboardTests.registrationPermissionsAndFreePropertyQuotaAreEnforced](../../src/test/java/org/hlrcs/HostDashboardTests.java#L994)<br>[H09682 HostDashboardTests.ownerCanRegisterAndApproveMultiplePropertiesWithoutMixingTheirRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1163)<br>[H09698 HostDashboardTests.freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1473) | `host · User` · `type · String` | `void` | — | — | — |
| [H09673 HostDashboardTests.concurrentRegistrationRequestsCreateOnlyOnePendingRecord](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1041) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H07127 PropertyRegistrationRepository.countByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L189) | `property_registrations` | `RuntimeException` |
| [H09674 HostDashboardTests.dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1061) | [H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09667 HostDashboardTests.submittedRegistrationPersistsPendingAndPrivateAttachments](../../src/test/java/org/hlrcs/HostDashboardTests.java#L938)<br>[H09675 HostDashboardTests.newHostReceivesVerifiedEmptyData](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1067)<br>[H09676 HostDashboardTests.pendingRegistrationIsNotTreatedAsNoRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1077)<br>[H09677 HostDashboardTests.dashboardIsScopedToAuthenticatedOwner](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1087)<br>[H09704 HostDashboardTests.roomsUseExistingOwnedTypeAndInheritedValuesSurviveReload](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1596)<br>[H09716 HostDashboardTests.nonHostAccessIsRejectedByBackend](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1812)<br>[H09731 HostDashboardTests.hostApplicationApprovalGrantsHostAccessOnlyAfterStaffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1994) | `token · String` · `query · String` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09675 HostDashboardTests.newHostReceivesVerifiedEmptyData](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1067) | — | — | `void` | [H09674 HostDashboardTests.dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1061)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619) | — | — |
| [H09676 HostDashboardTests.pendingRegistrationIsNotTreatedAsNoRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1077) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09674 HostDashboardTests.dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1061)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630) | `property_registrations` | — |
| [H09677 HostDashboardTests.dashboardIsScopedToAuthenticatedOwner](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1087) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09674 HostDashboardTests.dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1061)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630) | `properties` · `room_types` · `bookings` | — |
| [H09678 HostDashboardTests.hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1117) | [H09671 HostDashboardTests.registrationPermissionsAndFreePropertyQuotaAreEnforced](../../src/test/java/org/hlrcs/HostDashboardTests.java#L994)<br>[H09681 HostDashboardTests.roomTypeWaterMethodRoundTripsAndLegacyEditPreservesSelection](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1143)<br>[H09682 HostDashboardTests.ownerCanRegisterAndApproveMultiplePropertiesWithoutMixingTheirRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1163)<br>[H09684 HostDashboardTests.expandedRoomAmenitiesPersistThroughBatchCreationAndEditing](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1228)<br>[H09695 HostDashboardTests.multipleImagesArePrivateToTheirTypeAndEditsReplaceOnlyChosenImages](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1417)<br>[H09698 HostDashboardTests.freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1473)<br>[H09702 HostDashboardTests.bulkRoomStatusesPersistLeaseDatesClearVacancyAndInvalidateInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1541)<br>[H09704 HostDashboardTests.roomsUseExistingOwnedTypeAndInheritedValuesSurviveReload](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1596)<br>[H09705 HostDashboardTests.roomsRejectMissingForeignTypesBadFieldsAndDuplicateNumbers](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1626)<br>[H09707 HostDashboardTests.roomUpdateStatusAndDeletionAreOwnerScopedAndDoNotTouchBookings](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1672) | `token · String` · `path · String` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09679 HostDashboardTests.createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1126) | [H09681 HostDashboardTests.roomTypeWaterMethodRoundTripsAndLegacyEditPreservesSelection](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1143)<br>[H09683 HostDashboardTests.roomTypeCreationPersistsEveryFieldAndUsesAuthenticatedOwner](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1201)<br>[H09685 HostDashboardTests.roomTypeValidationAndPendingPropertyCannotCreateData](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1249)<br>[H09686 HostDashboardTests.concurrentTypeRequestsCannotDuplicateTheSameName](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1271)<br>[H09702 HostDashboardTests.bulkRoomStatusesPersistLeaseDatesClearVacancyAndInvalidateInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1541)<br>[H09703 HostDashboardTests.bulkRoomStatusesRejectForeignMissingOrInvalidTargetsWithoutPartialWrites](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1577)<br>[H09704 HostDashboardTests.roomsUseExistingOwnedTypeAndInheritedValuesSurviveReload](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1596)<br>[H09705 HostDashboardTests.roomsRejectMissingForeignTypesBadFieldsAndDuplicateNumbers](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1626)<br>[H09706 HostDashboardTests.simultaneousRoomCreationCannotDuplicateAndLinkedTypeCannotBeDeleted](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1658)<br>[H09707 HostDashboardTests.roomUpdateStatusAndDeletionAreOwnerScopedAndDoNotTouchBookings](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1672) | `token · String` · `value · Map<String, Object>` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137) | [H09681 HostDashboardTests.roomTypeWaterMethodRoundTripsAndLegacyEditPreservesSelection](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1143)<br>[H09682 HostDashboardTests.ownerCanRegisterAndApproveMultiplePropertiesWithoutMixingTheirRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1163)<br>[H09683 HostDashboardTests.roomTypeCreationPersistsEveryFieldAndUsesAuthenticatedOwner](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1201)<br>[H09684 HostDashboardTests.expandedRoomAmenitiesPersistThroughBatchCreationAndEditing](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1228)<br>[H09685 HostDashboardTests.roomTypeValidationAndPendingPropertyCannotCreateData](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1249)<br>[H09686 HostDashboardTests.concurrentTypeRequestsCannotDuplicateTheSameName](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1271)<br>[H09690 HostDashboardTests.unifiedRoomSetupRollsBackTypesAndImagesOnRoomConflict](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1322)<br>[H09693 HostDashboardTests.batchTypePersistsFinalPreviewAndRollsBackConflicts](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1388)<br>[H09694 HostDashboardTests.invalidBatchCannotLeavePartialTypesOrRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1406)<br>[H09695 HostDashboardTests.multipleImagesArePrivateToTheirTypeAndEditsReplaceOnlyChosenImages](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1417)<br>[H09696 HostDashboardTests.invalidImagesRollBackChangesAndDeletionPreservesBookingHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1448)<br>[H09702 HostDashboardTests.bulkRoomStatusesPersistLeaseDatesClearVacancyAndInvalidateInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1541)<br>[H09703 HostDashboardTests.bulkRoomStatusesRejectForeignMissingOrInvalidTargetsWithoutPartialWrites](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1577)<br>[H09704 HostDashboardTests.roomsUseExistingOwnedTypeAndInheritedValuesSurviveReload](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1596) … | `propertyId · Integer` | `Map<String, Object>` | — | — | — |
| [H09681 HostDashboardTests.roomTypeWaterMethodRoundTripsAndLegacyEditPreservesSelection](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1143) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H09679 HostDashboardTests.createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1126)<br>[H09688 HostDashboardTests.typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1298)<br>[H09678 HostDashboardTests.hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1117) | `properties` | — |
| [H09682 HostDashboardTests.ownerCanRegisterAndApproveMultiplePropertiesWithoutMixingTheirRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1163) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09672 HostDashboardTests.assignQuotaPlan](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1027)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09678 HostDashboardTests.hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1117)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09658 HostDashboardTests.propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L787)<br>[H09653 HostDashboardTests.staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L662)<br>[H09665 HostDashboardTests.currentRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L913)<br>[H07148 PropertyRepository.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L107)<br>[H09692 HostDashboardTests.batchType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1377)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H09708 HostDashboardTests.roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1699) | `properties` | — |
| [H09683 HostDashboardTests.roomTypeCreationPersistsEveryFieldAndUsesAuthenticatedOwner](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1201) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H09679 HostDashboardTests.createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1126)<br>[H09708 HostDashboardTests.roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1699)<br>[H07326 RoomTypeRepository.findByProperty_Owner_UserId](../../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L53) | `properties` · `room_types` | — |
| [H09684 HostDashboardTests.expandedRoomAmenitiesPersistThroughBatchCreationAndEditing](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1228) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H09692 HostDashboardTests.batchType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1377)<br>[H09678 HostDashboardTests.hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1117)<br>[H09688 HostDashboardTests.typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1298) | `properties` · `room_types` | — |
| [H09685 HostDashboardTests.roomTypeValidationAndPendingPropertyCannotCreateData](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1249) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H09679 HostDashboardTests.createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1126)<br>[H07326 RoomTypeRepository.findByProperty_Owner_UserId](../../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L53) | `properties` · `room_types` | — |
| [H09686 HostDashboardTests.concurrentTypeRequestsCannotDuplicateTheSameName](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1271) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09679 HostDashboardTests.createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1126)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H07326 RoomTypeRepository.findByProperty_Owner_UserId](../../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L53) | `properties` · `room_types` | `RuntimeException` |
| [H09687 HostDashboardTests.testImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1289) | [H09690 HostDashboardTests.unifiedRoomSetupRollsBackTypesAndImagesOnRoomConflict](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1322)<br>[H09693 HostDashboardTests.batchTypePersistsFinalPreviewAndRollsBackConflicts](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1388)<br>[H09695 HostDashboardTests.multipleImagesArePrivateToTheirTypeAndEditsReplaceOnlyChosenImages](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1417)<br>[H09696 HostDashboardTests.invalidImagesRollBackChangesAndDeletionPreservesBookingHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1448) | — | `TestImage` | — | — | — |
| [H09688 HostDashboardTests.typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1298) | [H09681 HostDashboardTests.roomTypeWaterMethodRoundTripsAndLegacyEditPreservesSelection](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1143)<br>[H09684 HostDashboardTests.expandedRoomAmenitiesPersistThroughBatchCreationAndEditing](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1228)<br>[H09695 HostDashboardTests.multipleImagesArePrivateToTheirTypeAndEditsReplaceOnlyChosenImages](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1417)<br>[H09696 HostDashboardTests.invalidImagesRollBackChangesAndDeletionPreservesBookingHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1448) | `token · String` · `id · Integer` · `value · Map<String, Object>` · `files · java.util.List<TestImage>` | `HttpResponse<String>` | [H09689 HostDashboardTests.hostMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1308) | — | — |
| [H09689 HostDashboardTests.hostMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1308) | [H09688 HostDashboardTests.typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1298)<br>[H09690 HostDashboardTests.unifiedRoomSetupRollsBackTypesAndImagesOnRoomConflict](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1322) | `token · String` · `path · String` · `method · String` · `partName · String` · `value · Map<String, Object>` · `files · java.util.List<TestImage>` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09690 HostDashboardTests.unifiedRoomSetupRollsBackTypesAndImagesOnRoomConflict](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1322) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H09625 HostDashboardTests.mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L76)<br>[H09689 HostDashboardTests.hostMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1308)<br>[H09687 HostDashboardTests.testImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1289)<br>[H07324 RoomTypeRepository.findByProperty_PropertyId](../../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L37)<br>[H07292 RoomRepository.countByProperty_PropertyId](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L215)<br>[H07320 RoomTypeImageRepository.findByRoomType_RoomTypeIdOrderByImageIdAsc](../../src/main/java/org/hlrcs/repository/RoomTypeImageRepository.java#L46) | `properties` · `room_types` · `rooms` · `room_type_images` | — |
| [H09691 HostDashboardTests.deleteType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1368) | [H09695 HostDashboardTests.multipleImagesArePrivateToTheirTypeAndEditsReplaceOnlyChosenImages](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1417)<br>[H09696 HostDashboardTests.invalidImagesRollBackChangesAndDeletionPreservesBookingHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1448)<br>[H09706 HostDashboardTests.simultaneousRoomCreationCannotDuplicateAndLinkedTypeCannotBeDeleted](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1658) | `token · String` · `id · int` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09692 HostDashboardTests.batchType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1377) | [H09682 HostDashboardTests.ownerCanRegisterAndApproveMultiplePropertiesWithoutMixingTheirRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1163)<br>[H09684 HostDashboardTests.expandedRoomAmenitiesPersistThroughBatchCreationAndEditing](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1228)<br>[H09693 HostDashboardTests.batchTypePersistsFinalPreviewAndRollsBackConflicts](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1388)<br>[H09694 HostDashboardTests.invalidBatchCannotLeavePartialTypesOrRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1406) | `auth · String` · `details · Map<String, Object>` · `drafts · java.util.List<Map<String, String>>` · `photos · java.util.List<TestImage>` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09693 HostDashboardTests.batchTypePersistsFinalPreviewAndRollsBackConflicts](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1388) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09692 HostDashboardTests.batchType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1377)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H09687 HostDashboardTests.testImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1289)<br>[H07326 RoomTypeRepository.findByProperty_Owner_UserId](../../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L53)<br>[H07284 RoomRepository.findByProperty_Owner_UserIdOrderByRoomNumberAsc](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L154) | `properties` · `room_type_images` · `room_types` · `rooms` | — |
| [H09694 HostDashboardTests.invalidBatchCannotLeavePartialTypesOrRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1406) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09692 HostDashboardTests.batchType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1377)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H07326 RoomTypeRepository.findByProperty_Owner_UserId](../../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L53)<br>[H07284 RoomRepository.findByProperty_Owner_UserIdOrderByRoomNumberAsc](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L154) | `properties` · `room_types` · `rooms` | — |
| [H09695 HostDashboardTests.multipleImagesArePrivateToTheirTypeAndEditsReplaceOnlyChosenImages](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1417) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09688 HostDashboardTests.typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1298)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H09687 HostDashboardTests.testImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1289)<br>[H09678 HostDashboardTests.hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1117)<br>[H09691 HostDashboardTests.deleteType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1368)<br>[H07320 RoomTypeImageRepository.findByRoomType_RoomTypeIdOrderByImageIdAsc](../../src/main/java/org/hlrcs/repository/RoomTypeImageRepository.java#L46) | `properties` · `room_types` · `wishlists` · `room_type_images` | — |
| [H09696 HostDashboardTests.invalidImagesRollBackChangesAndDeletionPreservesBookingHistory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1448) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H09688 HostDashboardTests.typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1298)<br>[H09687 HostDashboardTests.testImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1289)<br>[H07326 RoomTypeRepository.findByProperty_Owner_UserId](../../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L53)<br>[H09691 HostDashboardTests.deleteType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1368)<br>[H07320 RoomTypeImageRepository.findByRoomType_RoomTypeIdOrderByImageIdAsc](../../src/main/java/org/hlrcs/repository/RoomTypeImageRepository.java#L46) | `properties` · `room_types` · `bookings` · `room_type_images` | — |
| [H09697 HostDashboardTests.roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1468) | [H09698 HostDashboardTests.freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1473)<br>[H09699 HostDashboardTests.createQuotaRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1510)<br>[H09702 HostDashboardTests.bulkRoomStatusesPersistLeaseDatesClearVacancyAndInvalidateInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1541)<br>[H09703 HostDashboardTests.bulkRoomStatusesRejectForeignMissingOrInvalidTargetsWithoutPartialWrites](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1577)<br>[H09704 HostDashboardTests.roomsUseExistingOwnedTypeAndInheritedValuesSurviveReload](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1596)<br>[H09705 HostDashboardTests.roomsRejectMissingForeignTypesBadFieldsAndDuplicateNumbers](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1626)<br>[H09706 HostDashboardTests.simultaneousRoomCreationCannotDuplicateAndLinkedTypeCannotBeDeleted](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1658)<br>[H09707 HostDashboardTests.roomUpdateStatusAndDeletionAreOwnerScopedAndDoNotTouchBookings](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1672) | `typeId · int` · `number · String` | `Map<String, Object>` | — | — | — |
| [H09698 HostDashboardTests.freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1473) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09672 HostDashboardTests.assignQuotaPlan](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1027)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09625 HostDashboardTests.mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L76)<br>[H09624 HostDashboardTests.createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L65)<br>[H07294 RoomRepository.countByProperty_Owner_UserId](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L229)<br>[H09699 HostDashboardTests.createQuotaRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1510)<br>[H09678 HostDashboardTests.hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1117)<br>[H09700 HostDashboardTests.roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1524)<br>[H09697 HostDashboardTests.roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1468) | `properties` · `room_types` · `rooms` | — |
| [H09699 HostDashboardTests.createQuotaRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1510) | [H09698 HostDashboardTests.freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1473) | `jwt · String` · `typeId · int` · `number · String` | `HttpResponse<String>` | [H09700 HostDashboardTests.roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1524)<br>[H09697 HostDashboardTests.roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1468) | — | `java.util.concurrent.CompletionException` |
| [H09700 HostDashboardTests.roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1524) | [H09698 HostDashboardTests.freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1473)<br>[H09699 HostDashboardTests.createQuotaRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1510)<br>[H09702 HostDashboardTests.bulkRoomStatusesPersistLeaseDatesClearVacancyAndInvalidateInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1541)<br>[H09703 HostDashboardTests.bulkRoomStatusesRejectForeignMissingOrInvalidTargetsWithoutPartialWrites](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1577)<br>[H09704 HostDashboardTests.roomsUseExistingOwnedTypeAndInheritedValuesSurviveReload](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1596)<br>[H09705 HostDashboardTests.roomsRejectMissingForeignTypesBadFieldsAndDuplicateNumbers](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1626)<br>[H09706 HostDashboardTests.simultaneousRoomCreationCannotDuplicateAndLinkedTypeCannotBeDeleted](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1658)<br>[H09707 HostDashboardTests.roomUpdateStatusAndDeletionAreOwnerScopedAndDoNotTouchBookings](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1672) | `auth · String` · `method · String` · `id · Integer` · `data · Map<String, Object>` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09701 HostDashboardTests.bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1535) | [H09702 HostDashboardTests.bulkRoomStatusesPersistLeaseDatesClearVacancyAndInvalidateInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1541)<br>[H09703 HostDashboardTests.bulkRoomStatusesRejectForeignMissingOrInvalidTargetsWithoutPartialWrites](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1577)<br>[H09704 HostDashboardTests.roomsUseExistingOwnedTypeAndInheritedValuesSurviveReload](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1596)<br>[H09707 HostDashboardTests.roomUpdateStatusAndDeletionAreOwnerScopedAndDoNotTouchBookings](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1672) | `token · String` · `data · Map<String, Object>` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09702 HostDashboardTests.bulkRoomStatusesPersistLeaseDatesClearVacancyAndInvalidateInventory](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1541) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09679 HostDashboardTests.createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1126)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H09700 HostDashboardTests.roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1524)<br>[H09697 HostDashboardTests.roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1468)<br>[H09701 HostDashboardTests.bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1535)<br>[H07293 RoomRepository.countByProperty_PropertyIdAndStatus](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L222)<br>[H09678 HostDashboardTests.hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1117) | `properties` · `room_types` · `rooms` | — |
| [H09703 HostDashboardTests.bulkRoomStatusesRejectForeignMissingOrInvalidTargetsWithoutPartialWrites](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1577) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09679 HostDashboardTests.createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1126)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H09700 HostDashboardTests.roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1524)<br>[H09697 HostDashboardTests.roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1468)<br>[H09701 HostDashboardTests.bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1535) | `properties` · `rooms` | — |
| [H09704 HostDashboardTests.roomsUseExistingOwnedTypeAndInheritedValuesSurviveReload](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1596) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09679 HostDashboardTests.createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1126)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H09678 HostDashboardTests.hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1117)<br>[H09700 HostDashboardTests.roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1524)<br>[H09697 HostDashboardTests.roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1468)<br>[H09658 HostDashboardTests.propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L787)<br>[H09674 HostDashboardTests.dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1061)<br>[H09701 HostDashboardTests.bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1535)<br>[H07292 RoomRepository.countByProperty_PropertyId](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L215)<br>[H07293 RoomRepository.countByProperty_PropertyIdAndStatus](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L222) | `properties` · `room_types` · `rooms` | — |
| [H09705 HostDashboardTests.roomsRejectMissingForeignTypesBadFieldsAndDuplicateNumbers](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1626) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09679 HostDashboardTests.createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1126)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H09697 HostDashboardTests.roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1468)<br>[H09700 HostDashboardTests.roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1524)<br>[H07292 RoomRepository.countByProperty_PropertyId](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L215)<br>[H09678 HostDashboardTests.hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1117) | `properties` · `rooms` · `room_types` | — |
| [H09706 HostDashboardTests.simultaneousRoomCreationCannotDuplicateAndLinkedTypeCannotBeDeleted](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1658) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09679 HostDashboardTests.createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1126)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H09700 HostDashboardTests.roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1524)<br>[H09697 HostDashboardTests.roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1468)<br>[H09624 HostDashboardTests.createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L65)<br>[H09625 HostDashboardTests.mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L76)<br>[H07292 RoomRepository.countByProperty_PropertyId](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L215)<br>[H09691 HostDashboardTests.deleteType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1368) | `properties` · `rooms` | `RuntimeException` |
| [H09707 HostDashboardTests.roomUpdateStatusAndDeletionAreOwnerScopedAndDoNotTouchBookings](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1672) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09679 HostDashboardTests.createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1126)<br>[H09680 HostDashboardTests.typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1137)<br>[H09700 HostDashboardTests.roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1524)<br>[H09697 HostDashboardTests.roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1468)<br>[H09701 HostDashboardTests.bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1535)<br>[H09678 HostDashboardTests.hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1117) | `properties` · `bookings` · `room_types` · `rooms` | — |
| [H09708 HostDashboardTests.roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1699) | [H09682 HostDashboardTests.ownerCanRegisterAndApproveMultiplePropertiesWithoutMixingTheirRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1163)<br>[H09683 HostDashboardTests.roomTypeCreationPersistsEveryFieldAndUsesAuthenticatedOwner](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1201)<br>[H09709 HostDashboardTests.roomTypeListEmptyAndPermissionsAreReal](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1705)<br>[H09710 HostDashboardTests.roomTypeListDoesNotExposeOtherOwnersOrInventRoomData](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1718)<br>[H09711 HostDashboardTests.missingRoomTypesAndPendingRegistrationAreDifferentStates](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1742) | `token · String` · `query · String` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09709 HostDashboardTests.roomTypeListEmptyAndPermissionsAreReal](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1705) | — | — | `void` | [H09708 HostDashboardTests.roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1699)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619) | — | — |
| [H09710 HostDashboardTests.roomTypeListDoesNotExposeOtherOwnersOrInventRoomData](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1718) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09708 HostDashboardTests.roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1699)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630) | `properties` · `room_types` | — |
| [H09711 HostDashboardTests.missingRoomTypesAndPendingRegistrationAreDifferentStates](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1742) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09708 HostDashboardTests.roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1699)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630) | `properties` · `property_registrations` | — |
| [H09712 HostDashboardTests.viewingList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1760) | [H09713 HostDashboardTests.viewingListEmptyAndAccessControl](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1766)<br>[H09714 HostDashboardTests.viewingListIsCompleteAndScopedToAuthenticatedOwner](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1779)<br>[H09715 HostDashboardTests.viewingListDistinguishesPendingRegistrationFromEmptyBookings](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1800) | `token · String` · `query · String` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09713 HostDashboardTests.viewingListEmptyAndAccessControl](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1766) | — | — | `void` | [H09712 HostDashboardTests.viewingList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1760)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619) | — | — |
| [H09714 HostDashboardTests.viewingListIsCompleteAndScopedToAuthenticatedOwner](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1779) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09712 HostDashboardTests.viewingList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1760)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630) | `properties` · `room_types` · `bookings` | — |
| [H09715 HostDashboardTests.viewingListDistinguishesPendingRegistrationFromEmptyBookings](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1800) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09712 HostDashboardTests.viewingList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1760)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630) | `property_registrations` · `properties` | — |
| [H09716 HostDashboardTests.nonHostAccessIsRejectedByBackend](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1812) | — | — | `void` | [H09674 HostDashboardTests.dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1061)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619) | — | — |
| [H09717 HostDashboardTests.profileUpdate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1825) | [H09718 HostDashboardTests.profileFieldsAndAvatarPersistOnlyForAuthenticatedUser](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1831)<br>[H09719 HostDashboardTests.profileRejectsUnsafeAvatarAndInvalidFieldsWithoutSaving](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1849) | `token · String` · `fields · Map<String, Object>` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09718 HostDashboardTests.profileFieldsAndAvatarPersistOnlyForAuthenticatedUser](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1831) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09717 HostDashboardTests.profileUpdate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1825)<br>[H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | `users` | — |
| [H09719 HostDashboardTests.profileRejectsUnsafeAvatarAndInvalidFieldsWithoutSaving](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1849) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09717 HostDashboardTests.profileUpdate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1825) | `users` | — |
| [H09720 HostDashboardTests.hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1865) | [H09725 HostDashboardTests.hostApplicationIdentityIsAtomicPrivateAndNotInListResponses](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1905)<br>[H09726 HostDashboardTests.hostApplicationLegacyDataRemainsReadableAndIsNotClearedOnResubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1922)<br>[H09728 HostDashboardTests.hostApplicationRequiresBothSidesAndBackImageRemainsPrivate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1936)<br>[H09729 HostDashboardTests.hostApplicationIsOwnedPersistedValidatedAndNeverSelfGrantsRole](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1951)<br>[H09730 HostDashboardTests.hostApplicationSupplementAndRejectionEnforceVersionAndResubmissionRules](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1979)<br>[H09731 HostDashboardTests.hostApplicationApprovalGrantsHostAccessOnlyAfterStaffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1994) | `token · String` · `path · String` · `fields · Map<String, Object>` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09721 HostDashboardTests.hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1876) | [H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09725 HostDashboardTests.hostApplicationIdentityIsAtomicPrivateAndNotInListResponses](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1905)<br>[H09726 HostDashboardTests.hostApplicationLegacyDataRemainsReadableAndIsNotClearedOnResubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1922)<br>[H09729 HostDashboardTests.hostApplicationIsOwnedPersistedValidatedAndNeverSelfGrantsRole](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1951)<br>[H09730 HostDashboardTests.hostApplicationSupplementAndRejectionEnforceVersionAndResubmissionRules](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1979)<br>[H09731 HostDashboardTests.hostApplicationApprovalGrantsHostAccessOnlyAfterStaffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1994) | `token · String` · `path · String` | `HttpResponse<String>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09722 HostDashboardTests.applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1886) | [H09632 HostDashboardTests.onboardingConcurrentSubmissionsCreateOneCombinedDossier](../../src/test/java/org/hlrcs/HostDashboardTests.java#L245)<br>[H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09637 HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L335)<br>[H09725 HostDashboardTests.hostApplicationIdentityIsAtomicPrivateAndNotInListResponses](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1905)<br>[H09726 HostDashboardTests.hostApplicationLegacyDataRemainsReadableAndIsNotClearedOnResubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1922)<br>[H09728 HostDashboardTests.hostApplicationRequiresBothSidesAndBackImageRemainsPrivate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1936)<br>[H09729 HostDashboardTests.hostApplicationIsOwnedPersistedValidatedAndNeverSelfGrantsRole](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1951)<br>[H09730 HostDashboardTests.hostApplicationSupplementAndRejectionEnforceVersionAndResubmissionRules](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1979)<br>[H09731 HostDashboardTests.hostApplicationApprovalGrantsHostAccessOnlyAfterStaffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1994) | — | `User` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619) | `users` | — |
| [H09723 HostDashboardTests.identitySample](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1893) | [H09635 HostDashboardTests.onboardingSubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L278)<br>[H09725 HostDashboardTests.hostApplicationIdentityIsAtomicPrivateAndNotInListResponses](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1905)<br>[H09727 HostDashboardTests.hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1934)<br>[H09728 HostDashboardTests.hostApplicationRequiresBothSidesAndBackImageRemainsPrivate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1936) | — | `String` | — | — | `RuntimeException` |
| [H09724 HostDashboardTests.identityImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1900) | [H09725 HostDashboardTests.hostApplicationIdentityIsAtomicPrivateAndNotInListResponses](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1905)<br>[H09726 HostDashboardTests.hostApplicationLegacyDataRemainsReadableAndIsNotClearedOnResubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1922) | `jwt · String` · `id · int` | `HttpResponse<byte[]>` | [H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643) | — | — |
| [H09725 HostDashboardTests.hostApplicationIdentityIsAtomicPrivateAndNotInListResponses](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1905) | — | — | `void` | [H09722 HostDashboardTests.applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1886)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09727 HostDashboardTests.hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1934)<br>[H09720 HostDashboardTests.hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1865)<br>[H09724 HostDashboardTests.identityImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1900)<br>[H09723 HostDashboardTests.identitySample](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1893)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09721 HostDashboardTests.hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1876)<br>[H07148 PropertyRepository.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L107) | `properties` | — |
| [H09726 HostDashboardTests.hostApplicationLegacyDataRemainsReadableAndIsNotClearedOnResubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1922) | — | — | `void` | [H09722 HostDashboardTests.applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1886)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09724 HostDashboardTests.identityImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1900)<br>[H09721 HostDashboardTests.hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1876)<br>[H09727 HostDashboardTests.hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1934)<br>[H09720 HostDashboardTests.hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1865) | `host_applications` | — |
| [H09727 HostDashboardTests.hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1934) | [H09632 HostDashboardTests.onboardingConcurrentSubmissionsCreateOneCombinedDossier](../../src/test/java/org/hlrcs/HostDashboardTests.java#L245)<br>[H09636 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../../src/test/java/org/hlrcs/HostDashboardTests.java#L292)<br>[H09637 HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L335)<br>[H09725 HostDashboardTests.hostApplicationIdentityIsAtomicPrivateAndNotInListResponses](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1905)<br>[H09726 HostDashboardTests.hostApplicationLegacyDataRemainsReadableAndIsNotClearedOnResubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1922)<br>[H09728 HostDashboardTests.hostApplicationRequiresBothSidesAndBackImageRemainsPrivate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1936)<br>[H09729 HostDashboardTests.hostApplicationIsOwnedPersistedValidatedAndNeverSelfGrantsRole](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1951)<br>[H09730 HostDashboardTests.hostApplicationSupplementAndRejectionEnforceVersionAndResubmissionRules](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1979)<br>[H09731 HostDashboardTests.hostApplicationApprovalGrantsHostAccessOnlyAfterStaffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1994) | — | `Map<String, Object>` | [H09723 HostDashboardTests.identitySample](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1893) | — | — |
| [H09728 HostDashboardTests.hostApplicationRequiresBothSidesAndBackImageRemainsPrivate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1936) | — | — | `void` | [H09722 HostDashboardTests.applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1886)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09727 HostDashboardTests.hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1934)<br>[H09720 HostDashboardTests.hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1865)<br>[H06973 HostApplicationRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/HostApplicationRepository.java#L31)<br>[H09723 HostDashboardTests.identitySample](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1893)<br>[H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619) | `host_applications` | — |
| [H09729 HostDashboardTests.hostApplicationIsOwnedPersistedValidatedAndNeverSelfGrantsRole](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1951) | — | — | `void` | [H09722 HostDashboardTests.applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1886)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09721 HostDashboardTests.hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1876)<br>[H09727 HostDashboardTests.hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1934)<br>[H09720 HostDashboardTests.hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1865)<br>[H06973 HostApplicationRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/HostApplicationRepository.java#L31)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619) | `users` · `host_applications` | — |
| [H09730 HostDashboardTests.hostApplicationSupplementAndRejectionEnforceVersionAndResubmissionRules](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1979) | — | — | `void` | [H09722 HostDashboardTests.applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1886)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09720 HostDashboardTests.hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1865)<br>[H09727 HostDashboardTests.hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1934)<br>[H09721 HostDashboardTests.hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1876) | — | — |
| [H09731 HostDashboardTests.hostApplicationApprovalGrantsHostAccessOnlyAfterStaffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1994) | — | — | `void` | [H09722 HostDashboardTests.applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1886)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09720 HostDashboardTests.hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1865)<br>[H09727 HostDashboardTests.hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1934)<br>[H09674 HostDashboardTests.dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1061)<br>[H09721 HostDashboardTests.hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1876) | `users` | — |
| [H09732 HostDashboardTests.customQuietHoursAndInlineFieldNotesPersistAcrossRegistrationHostDetailAndEditSnapshot](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2007) | — | — | `void` | [H09649 HostDashboardTests.account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L619)<br>[H09650 HostDashboardTests.token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L630)<br>[H09662 HostDashboardTests.registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L863)<br>[H09663 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L879)<br>[H09664 HostDashboardTests.submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L889)<br>[H09638 HostDashboardTests.assignFixture](../../src/test/java/org/hlrcs/HostDashboardTests.java#L380)<br>[H09651 HostDashboardTests.uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L643)<br>[H09658 HostDashboardTests.propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L787)<br>[H09639 HostDashboardTests.propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L393) | `property_registrations` | — |

## [src/test/java/org/hlrcs/HostPlanPayOsTests.java](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09733 HostPlanPayOsTests.provider](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L78) | — | — | `void` | [H06776 PayOsClient.enabled](../../src/main/java/org/hlrcs/payment/provider/PayOsClient.java#L72)<br>[H06779 PayOsClient.create](../../src/main/java/org/hlrcs/payment/provider/PayOsClient.java#L109)<br>[H06782 PayOsClient.lookup](../../src/main/java/org/hlrcs/payment/provider/PayOsClient.java#L156)<br>[H06783 PayOsClient.verifyWebhook](../../src/main/java/org/hlrcs/payment/provider/PayOsClient.java#L168) | — | `(!….equals(payload.path(…).asText())) → dừng bằng ngoại lệ` · `AppException` |
| [H09734 HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L101) | — | — | `void` | [H09736 HostPlanPayOsTests.user](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L201)<br>[H09737 HostPlanPayOsTests.plan](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L213)<br>[H09740 HostPlanPayOsTests.call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L250)<br>[H09739 HostPlanPayOsTests.data](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L240)<br>[H09738 HostPlanPayOsTests.event](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L230)<br>[H06987 HostSubscriptionRepository.findTop50ByHostIdOrderByIdDesc](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L62)<br>[H09741 HostPlanPayOsTests.request](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L260) | — | — |
| [H09735 HostPlanPayOsTests.backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L160) | — | — | `void` | [H09736 HostPlanPayOsTests.user](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L201)<br>[H09737 HostPlanPayOsTests.plan](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L213)<br>[H09740 HostPlanPayOsTests.call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L250)<br>[H09739 HostPlanPayOsTests.data](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L240)<br>[H08057 HostPlanPurchaseService.reconcileOpenOrders](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L174)<br>[H06987 HostSubscriptionRepository.findTop50ByHostIdOrderByIdDesc](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L62) | `host_plan_purchases` | — |
| [H09736 HostPlanPayOsTests.user](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L201) | [H09734 HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L101)<br>[H09735 HostPlanPayOsTests.backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L160) | `role · UserRole` | `User` | — | `users` | — |
| [H09737 HostPlanPayOsTests.plan](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L213) | [H09734 HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L101)<br>[H09735 HostPlanPayOsTests.backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L160) | `amount · long` | `HostPlan` | — | — | — |
| [H09738 HostPlanPayOsTests.event](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L230) | [H09734 HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L101) | `code · long` · `signature · String` | `Map<String, Object>` | — | — | — |
| [H09739 HostPlanPayOsTests.data](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L240) | [H09734 HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L101)<br>[H09735 HostPlanPayOsTests.backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L160) | `response · HttpResponse<String>` | `JsonNode` | — | — | — |
| [H09740 HostPlanPayOsTests.call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L250) | [H09734 HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L101)<br>[H09735 HostPlanPayOsTests.backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L160) | `user · User` · `method · String` · `path · String` · `body · Object` | `HttpResponse<String>` | [H09741 HostPlanPayOsTests.request](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L260) | — | — |
| [H09741 HostPlanPayOsTests.request](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L260) | [H09734 HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L101)<br>[H09740 HostPlanPayOsTests.call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L250) | `user · User` · `method · String` · `path · String` · `body · Object` | `HttpRequest` | [H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | — | — |

## [src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10283 HostPlanDescriptionServiceTests.activeAccount](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L37) | — | — | `void` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07930 ContractVisionGateway.enabled](../../src/main/java/org/hlrcs/service/ContractVisionGateway.java#L90) | — | — |
| [H10284 HostPlanDescriptionServiceTests.usesHhTechWithOnlyPlanFactsAndLimitsRepeatCalls](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L47) | — | — | `void` | [H10287 HostPlanDescriptionServiceTests.respond](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L83)<br>[H08048 HostPlanDescriptionService.generate](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L89) | — | — |
| [H10285 HostPlanDescriptionServiceTests.rejectsDescriptionsThatCannotBeSaved](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L64) | — | — | `void` | [H10287 HostPlanDescriptionServiceTests.respond](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L83)<br>[H08048 HostPlanDescriptionService.generate](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L89) | — | — |
| [H10286 HostPlanDescriptionServiceTests.reportsMissingConfigurationWithoutSendingARequest](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L71) | — | — | `void` | [H07930 ContractVisionGateway.enabled](../../src/main/java/org/hlrcs/service/ContractVisionGateway.java#L90)<br>[H08048 HostPlanDescriptionService.generate](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L89) | — | — |
| [H10287 HostPlanDescriptionServiceTests.respond](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L83) | [H10284 HostPlanDescriptionServiceTests.usesHhTechWithOnlyPlanFactsAndLimitsRepeatCalls](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L47)<br>[H10285 HostPlanDescriptionServiceTests.rejectsDescriptionsThatCannotBeSaved](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L64) | `status · int` · `answer · String` | `void` | [H07936 ContractVisionGateway.describePlan](../../src/main/java/org/hlrcs/service/ContractVisionGateway.java#L153)<br>[H07941 ContractVisionGateway.answer](../../src/main/java/org/hlrcs/service/ContractVisionGateway.java#L262) | — | — |

## [src/test/java/org/hlrcs/service/HostPlanTransitionTests.java](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10288 HostPlanTransitionTests.setUp](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L54) | — | — | `void` | [H08069 HostPlanService.configureLegacyAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L57) | `users` | — |
| [H10289 HostPlanTransitionTests.existingHostKeepsExactlyTheThreePreviousFeatures](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L61) | — | — | `void` | [H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93) | — | — |
| [H10290 HostPlanTransitionTests.anOldAccountApprovedAfterTheCutoffStartsOnFree](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L69) | — | — | `void` | [H06973 HostApplicationRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/HostApplicationRepository.java#L31)<br>[H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93) | `host_applications` | — |
| [H10291 HostPlanTransitionTests.effectiveSubscriptionReplacesTransitionRights](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L80) | — | — | `void` | [H06985 HostSubscriptionRepository.effective](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L48)<br>[H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93) | — | — |
| [H10292 HostPlanTransitionTests.previousSubscriptionOrTransitionEndBringsHostBackToFree](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L91) | — | — | `void` | [H06983 HostSubscriptionRepository.existsByHostIdAndStartsAtLessThanEqual](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L35)<br>[H08071 HostPlanService.access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L93)<br>[H08069 HostPlanService.configureLegacyAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L57) | — | — |
| [H10293 HostPlanTransitionTests.adminCanRevokeTransitionAccessWithoutAnExistingSubscription](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L102) | — | — | `void` | [H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H06983 HostSubscriptionRepository.existsByHostIdAndStartsAtLessThanEqual](../../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L35)<br>[H08079 HostPlanService.revoke](../../src/main/java/org/hlrcs/service/HostPlanService.java#L234) | `users` | — |

## Nhánh if và lệnh trong thân hàm

Mở dòng nguồn để xem đủ hai vế nếu biểu thức bị rút gọn. Mỗi dòng chỉ gắn vào hàm bao gần nhất tìm được.

| Mã | Hàm | Biểu thức điều kiện | Nhánh đầu | Có nhánh thay thế |
| --- | --- | --- | --- | --- |
| [I00084](../../frontend/scripts/check-admin-and-role-login.cjs#L22) | — | `req.method()!==…` | `ExpressionStatement` | Không |
| [I00085](../../frontend/scripts/check-admin-and-role-login.cjs#L23) | — | `p===…` | `BlockStatement` | Không |
| [I00086](../../frontend/scripts/check-admin-and-role-login.cjs#L24) | — | `p===…` | `BlockStatement` | Không |
| [I00087](../../frontend/scripts/check-admin-and-role-login.cjs#L25) | — | `p===…` | `BlockStatement` | Không |
| [I00088](../../frontend/scripts/check-admin-and-role-login.cjs#L25) | — | `holdLogout` | `BlockStatement` | Không |
| [I00089](../../frontend/scripts/check-admin-and-role-login.cjs#L26) | — | `p.startsWith(…)` | `BlockStatement` | Không |
| [I00090](../../frontend/scripts/check-admin-and-role-login.cjs#L26) | — | `p.endsWith(…)` | `ReturnStatement` | Không |
| [I00091](../../frontend/scripts/check-admin-and-role-login.cjs#L26) | — | `p.endsWith(…)` | `ReturnStatement` | Không |
| [I00092](../../frontend/scripts/check-admin-and-role-login.cjs#L26) | — | `p.endsWith(…)` | `ReturnStatement` | Không |
| [I00093](../../frontend/scripts/check-admin-and-role-login.cjs#L27) | — | `p===…` | `ReturnStatement` | Không |
| [I00094](../../frontend/scripts/check-admin-and-role-login.cjs#L28) | — | `p===…` | `ReturnStatement` | Không |
| [I00095](../../frontend/scripts/check-admin-and-role-login.cjs#L29) | — | `p.startsWith(…)` | `BlockStatement` | Không |
| [I00096](../../frontend/scripts/check-admin-and-role-login.cjs#L29) | — | `p.endsWith(…)` | `ReturnStatement` | Không |
| [I00097](../../frontend/scripts/check-admin-and-role-login.cjs#L31) | — | `q` | `ExpressionStatement` | Không |
| [I00098](../../frontend/scripts/check-admin-and-role-login.cjs#L31) | — | `p.endsWith(…)&&role&&role!==…` | `ExpressionStatement` | Không |
| [I00099](../../frontend/scripts/check-admin-and-role-login.cjs#L31) | — | `url.searchParams.get(…)===…` | `ExpressionStatement` | Không |
| [I00100](../../frontend/scripts/check-admin-and-role-login.cjs#L33) | — | `p===…` | `ReturnStatement` | Không |
| [I00101](../../frontend/scripts/check-admin-and-role-login.cjs#L36) | — | `!sessionStorage.getItem(…)` | `BlockStatement` | Không |
| [I00102](../../frontend/scripts/check-admin-and-role-login.cjs#L50) | — | `[1440,375].includes(width)` | `ExpressionStatement` | Không |
| [I00247](../../frontend/scripts/check-host-dashboard-mobile.cjs#L44) | — | `url === …` | `ReturnStatement` | Không |
| [I00248](../../frontend/scripts/check-host-dashboard-mobile.cjs#L45) | — | `url.endsWith(…)` | `ReturnStatement` | Không |
| [I00249](../../frontend/scripts/check-host-dashboard-mobile.cjs#L48) | — | `url === …` | `BlockStatement` | Không |
| [I00250](../../frontend/scripts/check-host-dashboard-mobile.cjs#L50) | — | `hold` | `ExpressionStatement` | Không |
| [I00251](../../frontend/scripts/check-host-dashboard-mobile.cjs#L87) | — | `width === 390` | `ExpressionStatement` | Không |
| [I00252](../../frontend/scripts/check-host-dashboard.cjs#L39) | `H00176` | `!data.properties.length && !data.pendingRegistrationCount` | `BlockStatement` | Không |
| [I00253](../../frontend/scripts/check-host-dashboard.cjs#L56) | `H00176` | `width === 390` | `ExpressionStatement` | Không |
| [I00254](../../frontend/scripts/check-host-dashboard.cjs#L57) | `H00176` | `[1536,390].includes(width)` | `ExpressionStatement` | Không |
| [I00966](../../frontend/src/components/AdminServiceSummary.jsx#L40) | `H00368` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I01328](../../frontend/src/components/HostPlans.jsx#L131) | `H00614` | `version === requestVersion.current` | `ExpressionStatement` | Không |
| [I01329](../../frontend/src/components/HostPlans.jsx#L134) | `H00614` | `version === requestVersion.current` | `ExpressionStatement` | Không |
| [I01330](../../frontend/src/components/HostPlans.jsx#L187) | `H00619` | `!plan` | `ReturnStatement` | Không |
| [I01331](../../frontend/src/components/HostPlans.jsx#L188) | `H00619` | `plan.loading` | `ReturnStatement` | Không |
| [I01332](../../frontend/src/components/HostPlans.jsx#L189) | `H00619` | `plan.error` | `ReturnStatement` | Không |
| [I01333](../../frontend/src/components/HostPlans.jsx#L190) | `H00619` | `plan.has(feature)` | `ReturnStatement` | Không |
| [I01334](../../frontend/src/components/HostPlans.jsx#L304) | `H00624` | `!inFlightRef.current` | `ExpressionStatement` | Không |
| [I01335](../../frontend/src/components/HostPlans.jsx#L311) | `H00621` | `!inFlightRef.current` | `ExpressionStatement` | Không |
| [I01336](../../frontend/src/components/HostPlans.jsx#L320) | `H00621` | `inFlightRef.current` | `ReturnStatement` | Không |
| [I02027](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L112) | `H01158` | `!searchOpen` | `ReturnStatement` | Không |
| [I02028](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L120) | `H01163` | `!comboboxRef.current?.contains(event.target)` | `ExpressionStatement` | Không |
| [I02029](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L129) | `H01158` | `!searchOpen` | `ReturnStatement` | Không |
| [I02030](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L137) | `H01158` | `active` | `ExpressionStatement` | Không |
| [I02031](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L140) | `H01158` | `active` | `ExpressionStatement` | Không |
| [I02032](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L143) | `H01158` | `active` | `ExpressionStatement` | Không |
| [I02033](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L157) | `H01158` | `!selectedHost?.id` | `BlockStatement` | Không |
| [I02034](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L166) | `H01158` | `active` | `ExpressionStatement` | Không |
| [I02035](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L169) | `H01158` | `active` | `ExpressionStatement` | Không |
| [I02036](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L172) | `H01158` | `active` | `ExpressionStatement` | Không |
| [I02037](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L213) | `H01158` | `!currentAccess &#124;&#124; !selectedPlan` | `ReturnStatement` | Không |
| [I02038](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L239) | `H01166` | `busy` | `ReturnStatement` | Không |
| [I02039](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L256) | `H01167` | `matched` | `BlockStatement` | Không |
| [I02040](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L272) | `H01168` | `!canSubmit` | `ReturnStatement` | Không |
| [I02041](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L290) | `H01158` | `!busy` | `ExpressionStatement` | Không |
| [I02042](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L48) | `H01170` | `type === …` | `BlockStatement` | Không |
| [I02043](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L62) | `H01170` | `type === …` | `BlockStatement` | Không |
| [I02044](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L104) | `H01171` | `!isOpen` | `ReturnStatement` | Không |
| [I02045](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L111) | `H01172` | `!menuRef.current?.contains(event.target)` | `ExpressionStatement` | Không |
| [I02046](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L119) | `H01173` | `event.key === …` | `BlockStatement` | Không |
| [I02047](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L135) | `H01171` | `!canRevoke` | `ReturnStatement` | Không |
| [I02048](../../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx#L50) | `H01180` | `disabled &#124;&#124; pending.current` | `ReturnStatement` | Không |
| [I02049](../../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx#L51) | `H01180` | `validationMessage` | `BlockStatement` | Không |
| [I02050](../../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx#L66) | `H01180` | `pending.current !== controller` | `ReturnStatement` | Không |
| [I02051](../../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx#L68) | `H01180` | `!description &#124;&#124; description.length > 1000` | `BlockStatement` | Không |
| [I02052](../../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx#L74) | `H01180` | `pending.current === controller` | `BlockStatement` | Không |
| [I02053](../../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx#L78) | `H01180` | `pending.current === controller` | `BlockStatement` | Không |
| [I02054](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L66) | `H01181` | `!initialPlan` | `BlockStatement` | Không |
| [I02055](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L168) | `H01185` | `busy` | `ReturnStatement` | Không |
| [I02056](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L169) | `H01185` | `isDirty && !confirmDiscard` | `BlockStatement` | Không |
| [I02057](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L195) | `H01187` | `rawValue === …` | `BlockStatement` | Không |
| [I02058](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L211) | `H01188` | `isLockedFree &#124;&#124; busy` | `ReturnStatement` | Không |
| [I02059](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L226) | `H01189` | `isLockedFree &#124;&#124; busy` | `ReturnStatement` | Không |
| [I02060](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L244) | `H01190` | `busy` | `ReturnStatement` | Không |
| [I02061](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L246) | `H01190` | `Object.keys(errors).length > 0` | `ReturnStatement` | Không |
| [I02062](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L585) | `H01183` | `isLockedFree` | `BlockStatement` | Không |
| [I02063](../../frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx#L30) | `H01191` | `type === …` | `ReturnStatement` | Không |
| [I02064](../../frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx#L31) | `H01191` | `type === …` | `ReturnStatement` | Không |
| [I02065](../../frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx#L48) | `H01192` | `!host` | `ReturnStatement` | Không |
| [I02066](../../frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx#L63) | `H01192` | `!busy` | `ExpressionStatement` | Không |
| [I02067](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L31) | `H01198` | `target.getUTCMonth() !== m - 1` | `BlockStatement` | Không |
| [I02068](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L45) | `H01199` | `!startsOn &#124;&#124; planType === …` | `ReturnStatement` | Không |
| [I02069](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L47) | `H01199` | `!Number.isInteger(days) &#124;&#124; days < 1 &#124;&#124; days > 3650` | `ReturnStatement` | Không |
| [I02070](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L49) | `H01199` | `!Number.isFinite(startMs)` | `ReturnStatement` | Không |
| [I02071](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L60) | `H01200` | `!startsOn` | `ReturnStatement` | Không |
| [I02072](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L72) | `H01201` | `!row` | `ReturnStatement` | Không |
| [I02073](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L73) | `H01201` | `row.revokedAt` | `ReturnStatement` | Không |
| [I02074](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L74) | `H01201` | `row.supersededAt && Date.parse(row.supersededAt) <= nowMs` | `BlockStatement` | Không |
| [I02075](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L77) | `H01201` | `row.startsAt && Date.parse(row.startsAt) > nowMs` | `BlockStatement` | Không |
| [I02076](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L80) | `H01201` | `row.expiresAt && Date.parse(row.expiresAt) <= nowMs` | `BlockStatement` | Không |
| [I02077](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L97) | `H01202` | `!name` | `ExpressionStatement` | Có |
| [I02078](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L98) | `H01202` | `name.length > 100` | `ExpressionStatement` | Không |
| [I02079](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L100) | `H01202` | `!isLockedFree` | `BlockStatement` | Không |
| [I02080](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L103) | `H01202` | `!rawPrice &#124;&#124; !Number.isFinite(priceNum) &#124;&#124; !Number.isInteger(priceNum) &#124;&#124; priceNum < 1` | `BlockStatement` | Có |
| [I02081](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L105) | `H01202` | `priceNum > …` | `BlockStatement` | Không |
| [I02082](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L111) | `H01202` | `!rawDays &#124;&#124; !Number.isInteger(daysNum) &#124;&#124; daysNum < 1 &#124;&#124; daysNum > 3650` | `BlockStatement` | Không |
| [I02083](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L117) | `H01202` | `desc.length > 1000` | `ExpressionStatement` | Không |
| [I02084](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L125) | `H01202` | `val !== null && val !== … && val !== undefined` | `BlockStatement` | Không |
| [I02085](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L127) | `H01202` | `!Number.isInteger(n) &#124;&#124; n < 1 &#124;&#124; n > max` | `BlockStatement` | Không |
| [I02086](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L166) | `H01204` | `plan && plan.type !== … && plan.code !== … && plan.id != null` | `BlockStatement` | Không |
| [I02087](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L172) | `H01204` | `access?.type === …` | `BlockStatement` | Không |
| [I02088](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L173) | `H01204` | `access.planId != null` | `BlockStatement` | Có |
| [I02089](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L175) | `H01204` | `!paidPlans.has(key)` | `ExpressionStatement` | Không |
| [I02090](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L176) | `H01204` | `access.name` | `BlockStatement` | Không |
| [I02091](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L178) | `H01204` | `!paidPlans.has(key)` | `ExpressionStatement` | Không |
| [I02092](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L183) | `H01204` | `paidPlans.size >= 2` | `BlockStatement` | Không |
| [I02093](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L204) | `H01205` | `typeFilter && typeFilter !== …` | `BlockStatement` | Không |
| [I02094](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L205) | `H01205` | `typeFilter === … &#124;&#124; typeFilter === … &#124;&#124; typeFilter === …` | `BlockStatement` | Có |
| [I02095](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L206) | `H01205` | `accessType !== typeFilter` | `ReturnStatement` | Không |
| [I02096](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L207) | `H01205` | `typeFilter.startsWith(…)` | `BlockStatement` | Có |
| [I02097](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L208) | `H01205` | `accessType !== typeFilter.slice(5)` | `ReturnStatement` | Không |
| [I02098](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L209) | `H01205` | `typeFilter.startsWith(…)` | `BlockStatement` | Có |
| [I02099](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L210) | `H01205` | `accessType !== … &#124;&#124; String(access.planId) !== typeFilter.slice(5)` | `ReturnStatement` | Không |
| [I02100](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L211) | `H01205` | `typeFilter.startsWith(…)` | `BlockStatement` | Không |
| [I02101](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L212) | `H01205` | `accessType !== … &#124;&#124; normalizeText(access.name) !== typeFilter.slice(5)` | `ReturnStatement` | Không |
| [I02102](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L216) | `H01205` | `!q` | `ReturnStatement` | Không |
| [I02103](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L229) | `H01206` | `!access` | `BlockStatement` | Không |
| [I02104](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L239) | `H01206` | `access.type === …` | `BlockStatement` | Không |
| [I02105](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L252) | `H01206` | `access.type === …` | `BlockStatement` | Không |
| [I02106](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L265) | `H01206` | `access.type === …` | `BlockStatement` | Không |
| [I02107](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L291) | `H01207` | `!hasValidExpiry` | `BlockStatement` | Không |
| [I02108](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L323) | `H01208` | `statusFilter !== … && status.key !== statusFilter` | `ReturnStatement` | Không |
| [I02109](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L324) | `H01208` | `!q` | `ReturnStatement` | Không |
| [I02110](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L341) | `H01209` | `parts.length` | `BlockStatement` | Không |
| [I02906](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L45) | `H01741` | `!key &#124;&#124; typeof sessionStorage === …` | `ReturnStatement` | Không |
| [I02907](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L48) | `H01741` | `!raw` | `ReturnStatement` | Không |
| [I02908](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L50) | `H01741` | `parsed && /^\d{1,15}$/.test(String(parsed.orderCode &#124;&#124; …))` | `BlockStatement` | Không |
| [I02909](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L69) | `H01742` | `!key &#124;&#124; typeof sessionStorage === …` | `ReturnStatement` | Không |
| [I02910](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L87) | `H01743` | `!key &#124;&#124; typeof sessionStorage === …` | `ReturnStatement` | Không |
| [I02911](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L158) | `H01744` | `!eligible` | `ReturnStatement` | Không |
| [I02912](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L172) | `H01744` | `!eligible &#124;&#124; !urlCode &#124;&#124; !returnedFromPayOs &#124;&#124; autoOpenedReturnRef.current` | `ReturnStatement` | Không |
| [I02913](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L181) | `H01744` | `!eligible &#124;&#124; !activeCode` | `ReturnStatement` | Không |
| [I02914](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L196) | `H01745` | `reading&#124;&#124;controller.signal.aborted` | `ReturnStatement` | Không |
| [I02915](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L199) | `H01745` | `controller.signal.aborted &#124;&#124; activeCodeRef.current !== polledCode` | `ReturnStatement` | Không |
| [I02916](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L202) | `H01745` | `result.status === …` | `BlockStatement` | Có |
| [I02917](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L208) | `H01745` | `result.status === … && lastReloadedPaidRef.current !== result.orderCode` | `BlockStatement` | Không |
| [I02918](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L215) | `H01745` | `controller.signal.aborted &#124;&#124; activeCodeRef.current !== polledCode` | `ReturnStatement` | Không |
| [I02919](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L216) | `H01745` | `cause.status === 404` | `BlockStatement` | Không |
| [I02920](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L227) | `H01744` | `!event.resource_id&#124;&#124;String(event.resource_id)===String(activeCode)` | `ExpressionStatement` | Không |
| [I02921](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L268) | `H01744` | `creatingRef.current &#124;&#124; !enabled &#124;&#124; !eligible &#124;&#124; !plan` | `ReturnStatement` | Không |
| [I02922](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L281) | `H01744` | `controller.signal.aborted` | `ReturnStatement` | Không |
| [I02923](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L283) | `H01744` | `created.status === …` | `BlockStatement` | Không |
| [I02924](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L295) | `H01744` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I02925](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L300) | `H01744` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I02926](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L316) | `H01744` | `!enabled &#124;&#124; !eligible &#124;&#124; !plan` | `ReturnStatement` | Không |
| [I02927](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L321) | `H01744` | `hasValidPending` | `BlockStatement` | Không |
| [I02928](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L322) | `H01744` | `matchesPlanOrder(currentOrder, plan, storedPending?.planId)` | `BlockStatement` | Không |
| [I02929](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L333) | `H01744` | `currentOrder && currentOrder.status !== …` | `BlockStatement` | Không |
| [I02930](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L364) | `H01744` | `matchingPlan` | `ExpressionStatement` | Không |
| [I02931](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L380) | `H01744` | `!eligible &#124;&#124; !code &#124;&#124; manualCheckRef.current` | `ReturnStatement` | Không |
| [I02932](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L382) | `H01744` | `now - lastManualCheckAtRef.current < MANUAL_CHECK_COOLDOWN_MS` | `BlockStatement` | Không |
| [I02933](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L393) | `H01744` | `activeCodeRef.current !== code` | `ReturnStatement` | Không |
| [I02934](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L395) | `H01744` | `fresh.status === …` | `BlockStatement` | Có |
| [I02935](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L400) | `H01744` | `fresh.status === … && lastReloadedPaidRef.current !== fresh.orderCode` | `BlockStatement` | Không |
| [I02936](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L407) | `H01744` | `activeCodeRef.current === code` | `BlockStatement` | Không |
| [I02937](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L425) | `H01744` | `!plan` | `ReturnStatement` | Không |
| [I02938](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L443) | `H01744` | `creatingRef.current` | `ReturnStatement` | Không |
| [I02939](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L447) | `H01744` | `!isOrderPendingAndValid(currentOrder)` | `BlockStatement` | Không |
| [I02940](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L548) | `H01756` | `modalOpen` | `ReturnStatement` | Không |
| [I02941](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L549) | `H01756` | `!order && !checking` | `ReturnStatement` | Không |
| [I02942](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L551) | `H01756` | `checking && !order` | `BlockStatement` | Không |
| [I02943](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L560) | `H01756` | `isOrderPendingAndValid(order)` | `BlockStatement` | Không |
| [I02944](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L561) | `H01756` | `canResumeFromPlanCard` | `ReturnStatement` | Không |
| [I02951](../../frontend/src/components/subscription/feature-gate-config.js#L199) | `H01765` | `normalized === … &#124;&#124; normalized.startsWith(…)` | `BlockStatement` | Không |
| [I02952](../../frontend/src/components/subscription/feature-gate-config.js#L202) | `H01765` | `normalized === … &#124;&#124; normalized.startsWith(…)` | `BlockStatement` | Không |
| [I02953](../../frontend/src/components/subscription/feature-gate-config.js#L205) | `H01765` | `normalized === … &#124;&#124; normalized.startsWith(…)` | `BlockStatement` | Không |
| [I02954](../../frontend/src/components/subscription/feature-gate-config.js#L208) | `H01765` | `normalized === … &#124;&#124; normalized.startsWith(…)` | `BlockStatement` | Không |
| [I02955](../../frontend/src/components/subscription/feature-gate-config.js#L211) | `H01765` | `normalized === … &#124;&#124; normalized.startsWith(…)` | `BlockStatement` | Không |
| [I02956](../../frontend/src/components/subscription/feature-gate-config.js#L214) | `H01765` | `normalized === … &#124;&#124; normalized.startsWith(…)` | `BlockStatement` | Không |
| [I02957](../../frontend/src/components/subscription/feature-gate-config.js#L219) | `H01765` | `fallbackKey && FEATURE_GATE_CONFIGS[fallbackKey]` | `BlockStatement` | Không |
| [I02958](../../frontend/src/components/subscription/feature-gate-config.js#L245) | `H01766` | `featureKey && Object.hasOwn(SUBSCRIPTION_FEATURE_META, featureKey)` | `BlockStatement` | Không |
| [I02959](../../frontend/src/components/subscription/feature-gate-config.js#L248) | `H01766` | `screenKey && Object.hasOwn(FEATURE_GATE_CONFIGS, screenKey)` | `BlockStatement` | Không |
| [I02960](../../frontend/src/components/subscription/feature-gate-config.js#L262) | `H01767` | `!access &#124;&#124; typeof access !== …` | `ReturnStatement` | Không |
| [I02961](../../frontend/src/components/subscription/feature-gate-config.js#L264) | `H01767` | `!summary` | `ReturnStatement` | Không |
| [I02962](../../frontend/src/components/subscription/feature-gate-config.js#L268) | `H01767` | `summary.kind === …` | `BlockStatement` | Không |
| [I02963](../../frontend/src/components/subscription/feature-gate-config.js#L278) | `H01767` | `summary.kind === …` | `BlockStatement` | Không |
| [I02964](../../frontend/src/components/subscription/feature-gate-config.js#L288) | `H01767` | `summary.kind === …` | `BlockStatement` | Không |
| [I02965](../../frontend/src/components/subscription/feature-gate-config.js#L314) | `H01768` | `!Array.isArray(plans) &#124;&#124; !featureKey &#124;&#124; !Object.hasOwn(SUBSCRIPTION_FEATURE_META, featureKey)` | `BlockStatement` | Không |
| [I02991](../../frontend/src/components/subscription/subscription-helpers.js#L80) | `H01776` | `path === … &#124;&#124; path === …` | `ReturnStatement` | Không |
| [I02992](../../frontend/src/components/subscription/subscription-helpers.js#L91) | `H01777` | `!access?.features?.includes(feature)` | `ReturnStatement` | Không |
| [I02993](../../frontend/src/components/subscription/subscription-helpers.js#L109) | `H01778` | `!plan` | `ReturnStatement` | Không |
| [I02994](../../frontend/src/components/subscription/subscription-helpers.js#L120) | `H01779` | `!plan` | `ReturnStatement` | Không |
| [I02995](../../frontend/src/components/subscription/subscription-helpers.js#L135) | `H01780` | `!Number.isFinite(numeric)` | `ReturnStatement` | Không |
| [I02996](../../frontend/src/components/subscription/subscription-helpers.js#L146) | `H01781` | `!plan &#124;&#124; isFreePlan(plan) &#124;&#124; !plan.durationDays` | `BlockStatement` | Không |
| [I02997](../../frontend/src/components/subscription/subscription-helpers.js#L160) | `H01782` | `!isoString` | `ReturnStatement` | Không |
| [I02998](../../frontend/src/components/subscription/subscription-helpers.js#L162) | `H01782` | `!Number.isFinite(parsed)` | `ReturnStatement` | Không |
| [I02999](../../frontend/src/components/subscription/subscription-helpers.js#L178) | `H01783` | `limit == null &#124;&#124; !Number.isSafeInteger(used) &#124;&#124; used < 0` | `ReturnStatement` | Không |
| [I03000](../../frontend/src/components/subscription/subscription-helpers.js#L189) | `H01784` | `!source` | `ReturnStatement` | Không |
| [I03001](../../frontend/src/components/subscription/subscription-helpers.js#L218) | `H01785` | `!plan &#124;&#124; !access` | `ReturnStatement` | Không |
| [I03002](../../frontend/src/components/subscription/subscription-helpers.js#L219) | `H01785` | `access.planId != null && plan.id === access.planId` | `ReturnStatement` | Không |
| [I03003](../../frontend/src/components/subscription/subscription-helpers.js#L220) | `H01785` | `plan.code === … && access.type === …` | `ReturnStatement` | Không |
| [I03004](../../frontend/src/components/subscription/subscription-helpers.js#L231) | `H01786` | `!access` | `ReturnStatement` | Không |
| [I03005](../../frontend/src/components/subscription/subscription-helpers.js#L244) | `H01786` | `access.type === …` | `BlockStatement` | Không |
| [I03006](../../frontend/src/components/subscription/subscription-helpers.js#L261) | `H01786` | `access.type === …` | `BlockStatement` | Không |
| [I03007](../../frontend/src/components/subscription/subscription-helpers.js#L278) | `H01786` | `access.type === …` | `BlockStatement` | Không |
| [I03515](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L57) | `H02074` | `state.loading` | `ReturnStatement` | Không |
| [I03516](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L58) | `H02074` | `state.error` | `ReturnStatement` | Không |
| [I03517](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L59) | `H02074` | `!state.data?.content?.length` | `ReturnStatement` | Không |
| [I03518](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L136) | `H02080` | `event.key !== …` | `ReturnStatement` | Không |
| [I03519](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L138) | `H02080` | `document.activeElement !== (event.shiftKey ? first : last)` | `ReturnStatement` | Không |
| [I03520](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L145) | `H02079` | `!busy` | `ExpressionStatement` | Không |
| [I03521](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L156) | `H02079` | `!busy` | `ExpressionStatement` | Không |
| [I03522](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L185) | `H02081` | `[…,…].includes(view)` | `ExpressionStatement` | Không |
| [I03523](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L191) | `H02081` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I03524](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L191) | `H02081` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I03525](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L193) | `H02081` | `view===…&#124;&#124;view===…` | `ReturnStatement` | Không |
| [I03526](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L193) | `H02081` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I03527](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L193) | `H02081` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I03528](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L201) | `H02082` | `value===…&#124;&#124;value===…&#124;&#124;value===false` | `ExpressionStatement` | Có |
| [I03529](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L201) | `H02082` | `key!==…` | `ExpressionStatement` | Không |
| [I03530](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L221) | `H02084` | `!statusChange &#124;&#124; savingStatus` | `ReturnStatement` | Không |
| [I03531](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L227) | `H02084` | `!current.data &#124;&#124; current.data !== list.data` | `ReturnStatement` | Không |
| [I03532](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L91) | `H02086` | `manual && inFlightRef.current` | `ReturnStatement` | Không |
| [I03533](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L93) | `H02086` | `manual` | `ExpressionStatement` | Không |
| [I03534](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L104) | `H02086` | `manual` | `ExpressionStatement` | Không |
| [I03535](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L112) | `H02086` | `!inFlightRef.current` | `ExpressionStatement` | Không |
| [I03536](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L156) | `H02091` | `busy` | `ReturnStatement` | Không |
| [I03537](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L181) | `H02092` | `busy` | `ReturnStatement` | Không |
| [I03538](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L205) | `H02093` | `!toggleTarget &#124;&#124; busy` | `ReturnStatement` | Không |
| [I03539](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L239) | `H02094` | `!host &#124;&#124; busy` | `ReturnStatement` | Không |
| [I03540](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L518) | `H02086` | `!busy` | `ExpressionStatement` | Không |
| [I03541](../../frontend/src/pages/admin/StaffAccountForm.jsx#L47) | `H02096` | `submitting.current` | `ReturnStatement` | Không |
| [I03606](../../frontend/src/pages/host/HostDashboardPage.jsx#L70) | `H02128` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I03607](../../frontend/src/pages/host/HostDashboardPage.jsx#L70) | `H02128` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I03608](../../frontend/src/pages/host/HostDashboardPage.jsx#L84) | `H02128` | `!hasProperty` | `ReturnStatement` | Không |
| [I03609](../../frontend/src/pages/host/HostDashboardPage.jsx#L375) | `H02129` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I03610](../../frontend/src/pages/host/HostDashboardPage.jsx#L377) | `H02129` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I03611](../../frontend/src/pages/host/HostDashboardPage.jsx#L390) | `H02129` | `state.loading` | `BlockStatement` | Không |
| [I03612](../../frontend/src/pages/host/HostDashboardPage.jsx#L398) | `H02129` | `state.error` | `BlockStatement` | Không |
| [I04128](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L39) | `H02534` | `params.has(…)` | `ExpressionStatement` | Không |
| [I04129](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L40) | `H02533` | `state.loading &#124;&#124; state.error` | `ReturnStatement` | Không |
| [I04275](../../frontend/src/services/admin.js#L19) | `H02634` | `!data &#124;&#124; !Array.isArray(data.content) &#124;&#124; !Number.isInteger(data.totalElements) &#124;&#124; !Number.isInteger(data.totalPages) &#124;&#124; !Number.isInteger(data.num` | `ThrowStatement` | Không |
| [I04276](../../frontend/src/services/admin.js#L34) | `H02635` | `!Number.isInteger(data?.userId) &#124;&#124; typeof data.identifier !== … &#124;&#124; data.role !== … &#124;&#124; ![…, …].includes(data.channel)` | `BlockStatement` | Không |
| [I04277](../../frontend/src/services/admin.js#L49) | `H02636` | `!data &#124;&#124; ![…,…,…,…,…].every(key=>Number.isInteger(data[key])&&data[key]>=0) &#124;&#124; ![…,…,…,…].every(key=>Array.isArray(data[key]))` | `ThrowStatement` | Không |
| [I04278](../../frontend/src/services/admin.js#L59) | `H02637` | `!endpoint` | `ThrowStatement` | Không |
| [I04279](../../frontend/src/services/admin.js#L72) | `H02638` | `account?.userId !== userId &#124;&#124; account.status !== status` | `BlockStatement` | Không |
| [I08682](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L38) | `H06054` | `(!(handler instanceof HandlerMethod method))` | `RETURN` | Không |
| [I08683](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L41) | `H06054` | `(controller.equals(…) && !Set.of(…, …).contains(action))` | `EXPRESSION_STATEMENT` | Không |
| [I08684](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L42) | `H06054` | `(controller.equals(…) && Set.of(…, …, …, …, …).contains(action))` | `EXPRESSION_STATEMENT` | Không |
| [I08685](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L43) | `H06054` | `(!Set.of(…, …, …).contains(request.getMethod()))` | `IF` | Không |
| [I08686](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L44) | `H06054` | `(Set.of(…, …).contains(controller))` | `EXPRESSION_STATEMENT` | Không |
| [I08687](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L45) | `H06054` | `(controller.equals(…) && !Set.of(…, …, …, …).contains(action))` | `EXPRESSION_STATEMENT` | Không |
| [I08688](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L46) | `H06054` | `(controller.equals(…) &#124;&#124; controller.equals(…) &#124;&#124; controller.equals(…) &#124;&#124; controller.equals(…) && !action.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I08689](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L47) | `H06054` | `(controller.equals(…) && action.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I08690](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L49) | `H06054` | `(feature == Feature.ROOM_DEPOSIT && (plans.has(auth.getCurrentUser().getUserId(), Feature.E_INVOICE)))` | `RETURN` | Không |
| [I08691](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L50) | `H06054` | `(feature != null)` | `EXPRESSION_STATEMENT` | Không |
| [I08715](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L32) | `H06219` | `(search.length() > 100)` | `THROW` | Không |
| [I09172](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L55) | `H07511` | `(actor.getRole() != UserRole.ADMIN &#124;&#124; actor.getStatus() != UserStatus.ACTIVE)` | `THROW` | Không |
| [I09173](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L67) | `H07512` | `(page < 0 &#124;&#124; size < 1 &#124;&#124; size > 100)` | `THROW` | Không |
| [I09174](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L79) | `H07513` | `(q != null && q.length() > 200)` | `THROW` | Không |
| [I09175](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L107) | `H07515` | `(role != null && !role.isBlank() && !role.equals(…))` | `TRY` | Không |
| [I09176](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L125) | `H07516` | `(adminId == userId)` | `THROW` | Không |
| [I09177](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L134) | `H07516` | `(actor.getRole() != UserRole.ADMIN &#124;&#124; actor.getStatus() != UserStatus.ACTIVE &#124;&#124; actor.getSessionVersion() != principal.getSessionVersion())` | `THROW` | Không |
| [I09178](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L139) | `H07516` | `(target.getStatus() != status)` | `EXPRESSION_STATEMENT` | Không |
| [I09179](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L142) | `H07516` | `(realtime != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10008](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L91) | `H08048` | `(user.getStatus() != UserStatus.ACTIVE)` | `THROW` | Không |
| [I10009](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L94) | `H08048` | `(!gateway.enabled())` | `THROW` | Không |
| [I10010](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L101) | `H08048` | `(response.statusCode() == 429)` | `THROW` | Không |
| [I10011](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L104) | `H08048` | `(response.statusCode() != 200)` | `THROW` | Không |
| [I10012](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L105) | `H08048` | `(response.body().length > 65536)` | `THROW` | Không |
| [I10013](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L108) | `H08048` | `(answer.isBlank())` | `THROW` | Không |
| [I10014](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L111) | `H08048` | `(description.length() < 30 &#124;&#124; description.length() > MAX_DESCRIPTION_LENGTH &#124;&#124; description.contains(…) &#124;&#124; description.contains(…))` | `THROW` | Không |
| [I10015](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L138) | `H08049` | `(recent.putIfAbsent(userId, now) != null)` | `THROW` | Không |
| [I10016](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L101) | `H08054` | `(!payOs.enabled())` | `THROW` | Không |
| [I10017](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L106) | `H08054` | `(order.getPaymentLinkId() != null &#124;&#124; !order.getExpiresAt().isAfter(Instant.now()))` | `RETURN` | Không |
| [I10018](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L119) | `H08054` | `(!matches(current, payment.link()))` | `THROW` | Không |
| [I10019](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L120) | `H08054` | `(current.getStatus() == Status.OPEN)` | `EXPRESSION_STATEMENT` | Không |
| [I10020](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L123) | `H08054` | `(transfer != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10021](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L145) | `H08055` | `(!canPurchase(user))` | `THROW` | Không |
| [I10022](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L163) | `H08056` | `(order == null &#124;&#124; order.getStatus() == Status.PAID)` | `RETURN` | Không |
| [I10023](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L176) | `H08057` | `(!payOs.enabled())` | `RETURN` | Không |
| [I10024](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L186) | `H08057` | `(claimed)` | `TRY` | Không |
| [I10025](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L207) | `H08058` | `(!canPurchase(owner))` | `THROW` | Không |
| [I10026](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L210) | `H08058` | `(pending.isPresent())` | `RETURN` | Không |
| [I10027](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L214) | `H08058` | `(plan.getPrice().signum() <= 0 &#124;&#124; plan.getDurationDays() < 1 &#124;&#124; plan.getDurationDays() > 3650)` | `THROW` | Không |
| [I10028](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L218) | `H08058` | `(!Objects.equals(plan.getRevision(), revision))` | `THROW` | Không |
| [I10029](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L253) | `H08059` | `(verified.isPresent())` | `EXPRESSION_STATEMENT` | Không |
| [I10030](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L260) | `H08059` | `(realtime != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10031](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L274) | `H08060` | `(purchase.getStatus() == Status.PAID)` | `RETURN` | Không |
| [I10032](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L277) | `H08060` | `(!matches(purchase, verified))` | `THROW` | Không |
| [I10033](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L279) | `H08060` | `(verified.amountPaid() > 0 && (purchase.getReceivedAmount() == null &#124;&#124; verified.amountPaid() > purchase.getReceivedAmount()))` | `EXPRESSION_STATEMENT` | Không |
| [I10034](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L290) | `H08060` | `(realtime != null && (previousStatus != purchase.getStatus() &#124;&#124; !Objects.equals(previousReceived, purchase.getReceivedAmount())))` | `EXPRESSION_STATEMENT` | Không |
| [I10035](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L302) | `H08061` | `(verified.amountPaid() != purchase.getAmount() &#124;&#124; verified.amountRemaining() != 0)` | `EXPRESSION_STATEMENT` | Không |
| [I10036](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L308) | `H08061` | `(!canPurchase(host))` | `EXPRESSION_STATEMENT` | Không |
| [I10037](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L355) | `H08064` | `(checkoutUrl != null && !transferReceived && order.getQrPayload() != null)` | `VARIABLE` | Không |
| [I10038](../../src/main/java/org/hlrcs/service/HostPlanService.java#L33) | `H08068` | `(realtime != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10039](../../src/main/java/org/hlrcs/service/HostPlanService.java#L33) | `H08068` | `(roomRealtime != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10040](../../src/main/java/org/hlrcs/service/HostPlanService.java#L95) | `H08071` | `(user == null &#124;&#124; user.getStatus() != UserStatus.ACTIVE)` | `RETURN` | Không |
| [I10041](../../src/main/java/org/hlrcs/service/HostPlanService.java#L96) | `H08071` | `(user.getRole() == UserRole.ADMIN)` | `RETURN` | Không |
| [I10042](../../src/main/java/org/hlrcs/service/HostPlanService.java#L97) | `H08071` | `(user.getRole() != UserRole.ROOM_HOST)` | `RETURN` | Không |
| [I10043](../../src/main/java/org/hlrcs/service/HostPlanService.java#L100) | `H08071` | `(s == null)` | `RETURN` | Không |
| [I10044](../../src/main/java/org/hlrcs/service/HostPlanService.java#L101) | `H08071` | `(….equals(s.getPlanType()))` | `RETURN` | Không |
| [I10045](../../src/main/java/org/hlrcs/service/HostPlanService.java#L102) | `H08071` | `(s.isSheetSync())` | `EXPRESSION_STATEMENT` | Không |
| [I10046](../../src/main/java/org/hlrcs/service/HostPlanService.java#L102) | `H08071` | `(s.isUtilityBilling())` | `EXPRESSION_STATEMENT` | Không |
| [I10047](../../src/main/java/org/hlrcs/service/HostPlanService.java#L102) | `H08071` | `(s.isEInvoice())` | `EXPRESSION_STATEMENT` | Không |
| [I10048](../../src/main/java/org/hlrcs/service/HostPlanService.java#L102) | `H08071` | `(s.isRoomDeposit())` | `EXPRESSION_STATEMENT` | Không |
| [I10049](../../src/main/java/org/hlrcs/service/HostPlanService.java#L114) | `H08072` | `(legacyAccessUntil != null && !now.isBefore(legacyAccessUntil))` | `RETURN` | Không |
| [I10050](../../src/main/java/org/hlrcs/service/HostPlanService.java#L119) | `H08072` | `(hostSince == null &#124;&#124; !hostSince.isBefore(legacyHostCutoff) &#124;&#124; subscriptions.existsByHostIdAndStartsAtLessThanEqual(host.getUserId(), now))` | `RETURN` | Không |
| [I10051](../../src/main/java/org/hlrcs/service/HostPlanService.java#L138) | `H08074` | `(!has(host, feature))` | `THROW` | Không |
| [I10052](../../src/main/java/org/hlrcs/service/HostPlanService.java#L156) | `H08076` | `(input.name() == null &#124;&#124; input.name().strip().isEmpty() &#124;&#124; input.name().length() > 100 &#124;&#124; input.price() == null &#124;&#124; input.price().signum() < 0 &#124;&#124; input.price().compareTo(new BigDecimal(…)) > 0 &#124;&#124; input.price().stripTrailingZeros().scale() > 0 &#124;&#124; input.durationDays() < 0 &#124;&#124; input.durationDays() > 3650 &#124;&#124; !Set.of(…, …).contains(Objects.toString(input.type(), …)) &#124;&#124; input.description() != null && input.description().length() > 1000)` | `THROW` | Không |
| [I10053](../../src/main/java/org/hlrcs/service/HostPlanService.java#L157) | `H08076` | `(limit != null && (limit < 1 &#124;&#124; limit > 1000000))` | `THROW` | Không |
| [I10054](../../src/main/java/org/hlrcs/service/HostPlanService.java#L158) | `H08076` | `(input.maxImages() != null && input.maxImages() > 10)` | `THROW` | Không |
| [I10055](../../src/main/java/org/hlrcs/service/HostPlanService.java#L160) | `H08076` | `(….equals(input.type()) && (input.price().signum() != 0 &#124;&#124; !flags.isEmpty()))` | `THROW` | Không |
| [I10056](../../src/main/java/org/hlrcs/service/HostPlanService.java#L161) | `H08076` | `(….equals(input.type()) && (input.price().signum() <= 0 &#124;&#124; input.durationDays() < 1))` | `THROW` | Không |
| [I10057](../../src/main/java/org/hlrcs/service/HostPlanService.java#L163) | `H08076` | `(id == null && ….equals(input.type()))` | `THROW` | Không |
| [I10058](../../src/main/java/org/hlrcs/service/HostPlanService.java#L164) | `H08076` | `(….equals(p.getCode()) && (!….equals(input.name()) &#124;&#124; !….equals(input.type()) &#124;&#124; !input.active() &#124;&#124; input.durationDays() != 0))` | `THROW` | Không |
| [I10059](../../src/main/java/org/hlrcs/service/HostPlanService.java#L165) | `H08076` | `(id != null && !Objects.equals(p.getRevision(), input.revision()))` | `THROW` | Không |
| [I10060](../../src/main/java/org/hlrcs/service/HostPlanService.java#L167) | `H08076` | `(….equals(p.getCode()))` | `EXPRESSION_STATEMENT` | Không |
| [I10061](../../src/main/java/org/hlrcs/service/HostPlanService.java#L168) | `H08076` | `(realtime != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10062](../../src/main/java/org/hlrcs/service/HostPlanService.java#L181) | `H08077` | `(owner.getRole() != UserRole.ROOM_HOST &#124;&#124; owner.getStatus() != UserStatus.ACTIVE)` | `THROW` | Không |
| [I10063](../../src/main/java/org/hlrcs/service/HostPlanService.java#L183) | `H08077` | `(startDate == null)` | `EXPRESSION_STATEMENT` | Không |
| [I10064](../../src/main/java/org/hlrcs/service/HostPlanService.java#L184) | `H08077` | `(startDate.isBefore(today) &#124;&#124; startDate.isAfter(today.plusYears(1)) &#124;&#124; note == null &#124;&#124; note.strip().isEmpty() &#124;&#124; note.length() > 500)` | `THROW` | Không |
| [I10065](../../src/main/java/org/hlrcs/service/HostPlanService.java#L185) | `H08077` | `(!….equals(p.getType()) && (duration < 1 &#124;&#124; duration > 3650))` | `THROW` | Không |
| [I10066](../../src/main/java/org/hlrcs/service/HostPlanService.java#L187) | `H08077` | `(old.getSupersededAt() == null &#124;&#124; old.getSupersededAt().isAfter(start))` | `EXPRESSION_STATEMENT` | Không |
| [I10067](../../src/main/java/org/hlrcs/service/HostPlanService.java#L187) | `H08077` | `(deadlines != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10068](../../src/main/java/org/hlrcs/service/HostPlanService.java#L188) | `H08077` | `(deadlines != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10069](../../src/main/java/org/hlrcs/service/HostPlanService.java#L222) | `H08078` | `(deadlines != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10070](../../src/main/java/org/hlrcs/service/HostPlanService.java#L244) | `H08079` | `(deadlines != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10071](../../src/main/java/org/hlrcs/service/HostPlanService.java#L246) | `H08079` | `(….equals(current.type()))` | `VARIABLE` | Không |
| [I10072](../../src/main/java/org/hlrcs/service/HostPlanService.java#L291) | `H08082` | `(existing.isPresent())` | `EXPRESSION_STATEMENT` | Không |
| [I10073](../../src/main/java/org/hlrcs/service/HostPlanService.java#L313) | `H08083` | `(plan.getMaxProperties() == null)` | `EXPRESSION_STATEMENT` | Không |
| [I10074](../../src/main/java/org/hlrcs/service/HostPlanService.java#L314) | `H08083` | `(plan.getMaxRooms() == null)` | `EXPRESSION_STATEMENT` | Không |
| [I10075](../../src/main/java/org/hlrcs/service/HostPlanService.java#L332) | `H08085` | `(additionalRooms == 0)` | `RETURN` | Không |
| [I10076](../../src/main/java/org/hlrcs/service/HostPlanService.java#L334) | `H08085` | `(limit != null && rooms.countByProperty_Owner_UserId(owner) + additionalRooms > limit)` | `THROW` | Không |
| [I10077](../../src/main/java/org/hlrcs/service/HostPlanService.java#L355) | `H08087` | `(!canCreateProperty(owner))` | `THROW` | Không |
| [I10078](../../src/main/java/org/hlrcs/service/HostPlanService.java#L373) | `H08089` | `(realtime != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10079](../../src/main/java/org/hlrcs/service/HostPlanService.java#L382) | `H08090` | `(limit != null && count > previous && count > limit)` | `THROW` | Không |
| [I12208](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L82) | `H09292` | `(actor != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12209](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L190) | `H09299` | `(actor != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12210](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L344) | `H09307` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12211](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L345) | `H09307` | `(body != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12300](../../src/test/java/org/hlrcs/HostDashboardTests.java#L43) | `H09622` | `(jwt != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12301](../../src/test/java/org/hlrcs/HostDashboardTests.java#L67) | `H09624` | `(jwt != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12302](../../src/test/java/org/hlrcs/HostDashboardTests.java#L269) | `H09634` | `(jwt != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12303](../../src/test/java/org/hlrcs/HostDashboardTests.java#L288) | `H09635` | `(jwt != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12304](../../src/test/java/org/hlrcs/HostDashboardTests.java#L383) | `H09638` | `(row != null && staff.getRole() == UserRole.STAFF && row.getAssignedStaff() == null)` | `EXPRESSION_STATEMENT` | Không |
| [I12305](../../src/test/java/org/hlrcs/HostDashboardTests.java#L395) | `H09639` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12306](../../src/test/java/org/hlrcs/HostDashboardTests.java#L408) | `H09640` | `(document != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12307](../../src/test/java/org/hlrcs/HostDashboardTests.java#L597) | `H09648` | `(row.path(…).asInt() == property.getPropertyId())` | `EXPRESSION_STATEMENT` | Không |
| [I12308](../../src/test/java/org/hlrcs/HostDashboardTests.java#L652) | `H09652` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12309](../../src/test/java/org/hlrcs/HostDashboardTests.java#L789) | `H09658` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12310](../../src/test/java/org/hlrcs/HostDashboardTests.java#L896) | `H09664` | `(part.equals(…) && !includeFireSafety)` | `CONTINUE` | Không |
| [I12311](../../src/test/java/org/hlrcs/HostDashboardTests.java#L904) | `H09664` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12312](../../src/test/java/org/hlrcs/HostDashboardTests.java#L915) | `H09665` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12313](../../src/test/java/org/hlrcs/HostDashboardTests.java#L959) | `H09668` | `(mode.equals(…))` | `EXPRESSION_STATEMENT` | Có |
| [I12314](../../src/test/java/org/hlrcs/HostDashboardTests.java#L960) | `H09668` | `(mode.equals(…))` | `EXPRESSION_STATEMENT` | Có |
| [I12315](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1063) | `H09674` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12316](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1128) | `H09679` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12317](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1526) | `H09700` | `(auth != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12318](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1537) | `H09701` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12319](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1701) | `H09708` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12320](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1762) | `H09712` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12321](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1827) | `H09717` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12322](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1867) | `H09720` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12323](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1877) | `H09721` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12324](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1901) | `H09724` | `(jwt != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12325](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L93) | `H09733` | `(!….equals(payload.path(…).asText()))` | `THROW` | Không |
| [I12326](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L262) | `H09741` | `(user != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12327](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L263) | `H09741` | `(body != null)` | `EXPRESSION_STATEMENT` | Không |

## Callback và lambda

| Mã | Hàm chứa | Tham số | Điểm nhận | Dòng kết thúc |
| --- | --- | --- | --- | --- |
| [L00072 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L9) | — | — | `async()=>{const browser=await chromium.launch({channel:…,headless:true});try{ const page=await browser.newPage({viewport:{width:1440,height:1000}}` | 59 |
| [L00073 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L10) | — | `e` | `page.on` | 10 |
| [L00074 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L12) | — | `_, i` | `Array.from` | 12 |
| [L00075 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L13) | — | `_, i` | `Array.from` | 13 |
| [L00076 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L14) | — | `_, i` | `Array.from` | 14 |
| [L00077 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L20) | `H00061` | `role` | `[…,…,…,…].map` | 20 |
| [L00078 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L21) | — | `route` | `page.route` | 35 |
| [L00079 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L24) | — | `k` | `Object.keys(actors).find` | 24 |
| [L00080 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L25) | — | `resolve` | `Promise` | 25 |
| [L00081 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L31) | — | `r` | `rows.filter` | 31 |
| [L00082 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L31) | — | `v` | `[r.fullName,r.email,r.name,r.ownerName].some` | 31 |
| [L00083 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L31) | — | `r` | `rows.filter` | 31 |
| [L00084 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L31) | — | `r` | `rows.filter` | 31 |
| [L00085 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L36) | — | — | `page.addInitScript` | 36 |
| [L00086 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L40) | — | — | `page.evaluate` | 40 |
| [L00087 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L46) | — | — | `page.evaluate` | 46 |
| [L00088 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L47) | — | — | `page.evaluate` | 47 |
| [L00089 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L49) | — | — | `page.waitForFunction` | 49 |
| [L00090 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L50) | — | — | `page.evaluate` | 50 |
| [L00091 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L51) | — | — | `page.waitForFunction` | 51 |
| [L00092 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L52) | — | — | `page.waitForFunction` | 52 |
| [L00093 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L53) | — | — | `page.waitForFunction` | 53 |
| [L00094 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L53) | — | — | `page.waitForFunction` | 53 |
| [L00095 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L56) | — | — | `page.evaluate` | 56 |
| [L00096 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L57) | — | — | `page.evaluate` | 57 |
| [L00097 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L58) | — | `p` | `writes.every` | 58 |
| [L00098 check-admin-and-role-login.cjs](../../frontend/scripts/check-admin-and-role-login.cjs#L59) | — | `e` | `(async()=>{const browser=await chromium.launch({channel:…,headless:true});try{ const page=await browser.newPage({viewport:{width:1440,height:1000}` | 59 |
| [L00386 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L13) | — | — | `async () => { const browser = await chromium.launch({ channel: …, headless: true }); try { const page = await browser.newPage({ viewport: { width:` | 159 |
| [L00387 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L18) | — | `error` | `page.on` | 18 |
| [L00388 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L35) | — | — | `page.addInitScript` | 35 |
| [L00389 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L36) | — | `route` | `page.route` | 54 |
| [L00390 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L50) | — | `resolve` | `Promise` | 50 |
| [L00391 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L61) | `H00175` | — | `page.evaluate` | 61 |
| [L00392 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L62) | `H00175` | `nodes` | `page.locator(…).evaluateAll` | 65 |
| [L00393 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L62) | `H00175` | `node` | `nodes.filter` | 65 |
| [L00394 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L65) | `H00175` | `node` | `nodes.filter(node => { const box = node.getBoundingClientRect(); return box.width > 0 && (box.x < -1 &#124;&#124; box.right > innerWidth + 1); }).map` | 65 |
| [L00395 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L72) | — | — | `page.evaluate` | 72 |
| [L00396 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L77) | — | `node` | `page.locator(…).evaluate` | 77 |
| [L00397 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L92) | — | — | `page.evaluate` | 92 |
| [L00398 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L95) | — | `node` | `page.locator(…).evaluate` | 95 |
| [L00399 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L98) | — | `node` | `page.locator(…).evaluate` | 98 |
| [L00400 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L99) | — | — | `page.evaluate` | 99 |
| [L00401 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L152) | — | — | `page.waitForFunction` | 152 |
| [L00402 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L153) | — | `resolve` | `Promise` | 153 |
| [L00403 check-host-dashboard-mobile.cjs](../../frontend/scripts/check-host-dashboard-mobile.cjs#L159) | — | `error` | `(async () => { const browser = await chromium.launch({ channel: …, headless: true }); try { const page = await browser.newPage({ viewport: { width` | 159 |
| [L00404 check-host-dashboard.cjs](../../frontend/scripts/check-host-dashboard.cjs#L25) | `H00176` | `error` | `page.on` | 25 |
| [L00405 check-host-dashboard.cjs](../../frontend/scripts/check-host-dashboard.cjs#L31) | `H00176` | — | `page.evaluate` | 35 |
| [L00406 check-host-dashboard.cjs](../../frontend/scripts/check-host-dashboard.cjs#L48) | `H00176` | `route` | `page.route` | 48 |
| [L00407 check-host-dashboard.cjs](../../frontend/scripts/check-host-dashboard.cjs#L55) | `H00176` | — | `page.evaluate` | 55 |
| [L00408 check-host-dashboard.cjs](../../frontend/scripts/check-host-dashboard.cjs#L56) | `H00176` | `element` | `page.locator(…).evaluate` | 56 |
| [L00409 check-host-dashboard.cjs](../../frontend/scripts/check-host-dashboard.cjs#L76) | — | `error` | `main().catch` | 76 |
| [L01689 AdminServiceSummary.jsx](../../frontend/src/components/AdminServiceSummary.jsx#L40) | `H00368` | — | `useEffect` | 40 |
| [L01690 AdminServiceSummary.jsx](../../frontend/src/components/AdminServiceSummary.jsx#L40) | `H00368` | `e` | `load(c.signal).then(apply).catch` | 40 |
| [L01691 AdminServiceSummary.jsx](../../frontend/src/components/AdminServiceSummary.jsx#L40) | `H00368` | — | — | 40 |
| [L01692 AdminServiceSummary.jsx](../../frontend/src/components/AdminServiceSummary.jsx#L42) | `H00368` | `r` | `data.applications.filter` | 42 |
| [L01693 AdminServiceSummary.jsx](../../frontend/src/components/AdminServiceSummary.jsx#L42) | `H00368` | `r` | `data.applications.filter` | 42 |
| [L01694 AdminServiceSummary.jsx](../../frontend/src/components/AdminServiceSummary.jsx#L42) | `H00368` | `r` | `data.reports.filter` | 42 |
| [L02318 HostPlanCard.jsx](../../frontend/src/components/HostPlanCard.jsx#L17) | `H00602` | `key` | `Object.keys(featureNames).filter` | 17 |
| [L02319 HostPlanCard.jsx](../../frontend/src/components/HostPlanCard.jsx#L25) | `H00603` | `[key,label]` | `[[…,…],[…,…],[…,…]].map` | 25 |
| [L02320 HostPlanCard.jsx](../../frontend/src/components/HostPlanCard.jsx#L39) | `H00604` | `[key,label]` | `Object.entries(featureNames).map` | 39 |
| [L02321 HostPlanCard.jsx](../../frontend/src/components/HostPlanCard.jsx#L40) | `H00604` | — | — | 40 |
| [L02322 HostPlanCard.jsx](../../frontend/src/components/HostPlanCard.jsx#L40) | `H00604` | — | — | 40 |
| [L02323 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L127) | `H00614` | — | `useCallback` | 136 |
| [L02324 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L140) | `H00614` | — | `useEffect` | 147 |
| [L02325 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L143) | `H00614` | — | — | 146 |
| [L02326 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L259) | `H00621` | — | `useCallback` | 266 |
| [L02327 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L260) | `H00621` | `previous` | `setSearchParams` | 265 |
| [L02328 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L275) | `H00621` | — | `useCallback` | 287 |
| [L02329 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L278) | `H00621` | `rows` | `planApi .catalog() .then` | 282 |
| [L02330 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L283) | `H00621` | `e` | `planApi .catalog() .then(rows => { setCatalog(Array.isArray(rows) ? rows : []); setError(…); setCatalogLoaded(true); }) .catch` | 286 |
| [L02331 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L297) | `H00621` | — | `useEffect` | 310 |
| [L02332 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L307) | `H00621` | — | — | 309 |
| [L02333 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L311) | `H00621` | — | `useRealtime` | 311 |
| [L02334 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L319) | `H00621` | — | `useCallback` | 329 |
| [L02335 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L332) | `H00621` | `item` | `catalog.filter` | 332 |
| [L02336 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L335) | `H00621` | `item` | `supportingPlans.map` | 335 |
| [L02337 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L338) | `H00621` | `item` | `supportingPlans.map` | 338 |
| [L02338 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L343) | `H00621` | `item` | `visiblePlans.some` | 343 |
| [L02339 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L389) | `H00621` | — | — | 392 |
| [L02340 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L390) | `H00621` | `item` | `catalog.find` | 390 |
| [L02341 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L458) | `H00621` | `item` | `visiblePlans.map` | 472 |
| [L02342 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L511) | `H00621` | `item` | `catalog.find` | 511 |
| [L02343 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L522) | `H00621` | — | — | 525 |
| [L02344 HostPlans.jsx](../../frontend/src/components/HostPlans.jsx#L523) | `H00621` | `item` | `catalog.find` | 523 |
| [L03909 AdminPlanCatalogCard.jsx](../../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx#L89) | `H01157` | `item` | `quotas.map` | 102 |
| [L03910 AdminPlanCatalogCard.jsx](../../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx#L114) | `H01157` | — | — | 114 |
| [L03911 AdminPlanCatalogCard.jsx](../../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx#L125) | `H01157` | — | — | 125 |
| [L03912 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L59) | `H01158` | — | `useMemo` | 59 |
| [L03913 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L62) | `H01158` | — | `useMemo` | 62 |
| [L03914 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L65) | `H01158` | — | `useMemo` | 65 |
| [L03915 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L65) | `H01158` | `p` | `plans.filter` | 65 |
| [L03916 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L70) | `H01158` | — | `useMemo` | 70 |
| [L03917 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L70) | `H01158` | `h` | `knownHosts.find` | 70 |
| [L03918 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L111) | `H01158` | — | `useEffect` | 124 |
| [L03919 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L123) | `H01158` | — | — | 123 |
| [L03920 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L128) | `H01158` | — | `useEffect` | 150 |
| [L03921 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L133) | `H01158` | — | `setTimeout` | 145 |
| [L03922 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L136) | `H01158` | `rows` | `planApi .hosts(searchQuery.trim()) .then` | 138 |
| [L03923 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L139) | `H01158` | `err` | `planApi .hosts(searchQuery.trim()) .then(rows => { if (active) setSearchResults(Array.isArray(rows) ? rows : []); }) .catch` | 141 |
| [L03924 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L142) | `H01158` | — | `planApi .hosts(searchQuery.trim()) .then(rows => { if (active) setSearchResults(Array.isArray(rows) ? rows : []); }) .catch(err => { if (active) s` | 144 |
| [L03925 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L146) | `H01158` | — | — | 149 |
| [L03926 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L154) | `H01158` | — | `useEffect` | 177 |
| [L03927 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L165) | `H01158` | `data` | `planApi .status(selectedHost.id) .then` | 167 |
| [L03928 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L168) | `H01158` | `err` | `planApi .status(selectedHost.id) .then(data => { if (active) setHostStatus(data); }) .catch` | 170 |
| [L03929 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L171) | `H01158` | — | `planApi .status(selectedHost.id) .then(data => { if (active) setHostStatus(data); }) .catch(err => { if (active) setStatusError(err.message &#124;&#124; …);` | 173 |
| [L03930 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L174) | `H01158` | — | — | 176 |
| [L03931 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L179) | `H01158` | `p` | `activePlans.find` | 179 |
| [L03932 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L212) | `H01158` | — | `useMemo` | 219 |
| [L03933 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L216) | `H01158` | `key` | `[...after].filter` | 216 |
| [L03934 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L217) | `H01158` | `key` | `[...before].filter` | 217 |
| [L03935 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L255) | `H01167` | `p` | `activePlans.find` | 255 |
| [L03936 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L290) | `H01158` | — | — | 290 |
| [L03937 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L341) | `H01158` | — | — | 341 |
| [L03938 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L342) | `H01158` | `e` | — | 345 |
| [L03939 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L376) | `H01158` | `host` | `searchResults.map` | 397 |
| [L03940 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L385) | `H01158` | — | — | 385 |
| [L03941 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L468) | `H01158` | `e` | — | 468 |
| [L03942 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L471) | `H01158` | `p` | `activePlans.map` | 476 |
| [L03943 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L499) | `H01158` | `key` | `featureDelta.added.map` | 503 |
| [L03944 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L504) | `H01158` | `key` | `featureDelta.removed.map` | 508 |
| [L03945 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L535) | `H01158` | `e` | — | 535 |
| [L03946 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L558) | `H01158` | `e` | — | 558 |
| [L03947 AssignPlanDrawer.jsx](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L616) | `H01158` | `e` | — | 616 |
| [L03948 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L103) | `H01171` | — | `useEffect` | 132 |
| [L03949 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L128) | `H01171` | — | — | 131 |
| [L03950 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L160) | `H01171` | — | — | 163 |
| [L03951 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L189) | `H01174` | `_, idx` | `Array.from` | 207 |
| [L03952 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L245) | `H01175` | — | `useMemo` | 245 |
| [L03953 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L250) | `H01175` | `opt` | `filterOptions.some` | 250 |
| [L03954 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L257) | `H01175` | — | `useMemo` | 257 |
| [L03955 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L300) | `H01175` | `e` | — | 303 |
| [L03956 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L310) | `H01175` | — | — | 313 |
| [L03957 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L324) | `H01175` | `e` | — | 327 |
| [L03958 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L329) | `H01175` | `opt` | `filterOptions.map` | 333 |
| [L03959 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L407) | `H01175` | `host, rowIdx` | `visible.map` | 488 |
| [L03960 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L466) | `H01175` | — | — | 466 |
| [L03961 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L478) | `H01175` | — | — | 479 |
| [L03962 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L479) | `H01175` | `prev` | `setOpenMenuHostId` | 479 |
| [L03963 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L481) | `H01175` | — | — | 481 |
| [L03964 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L507) | `H01175` | `e` | — | 510 |
| [L03965 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L512) | `H01175` | `size` | `PAGE_SIZE_OPTIONS.map` | 514 |
| [L03966 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L526) | `H01175` | — | — | 526 |
| [L03967 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L526) | `H01175` | `p` | `setPage` | 526 |
| [L03968 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L531) | `H01175` | `item` | `paginationRange(safePage, totalPages).map` | 544 |
| [L03969 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L540) | `H01175` | — | — | 540 |
| [L03970 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L553) | `H01175` | — | — | 553 |
| [L03971 HostSubscriptionTable.jsx](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L553) | `H01175` | `p` | `setPage` | 553 |
| [L03972 PlanDescriptionAssist.jsx](../../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx#L36) | `H01179` | — | `useEffect` | 39 |
| [L03973 PlanDescriptionAssist.jsx](../../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx#L36) | `H01179` | — | — | 39 |
| [L03974 PlanDescriptionAssist.jsx](../../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx#L104) | `H01179` | — | — | 107 |
| [L03975 PlanDescriptionAssist.jsx](../../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx#L108) | `H01179` | — | — | 111 |
| [L03976 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L130) | `H01183` | — | `useState` | 130 |
| [L03977 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L131) | `H01183` | — | `useState` | 131 |
| [L03978 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L143) | `H01183` | — | `useMemo` | 143 |
| [L03979 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L184) | `H01186` | `prev` | `setDraft` | 184 |
| [L03980 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L212) | `H01188` | `prev` | `setDraft` | 217 |
| [L03981 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L215) | `H01188` | `item` | `prev.features.filter` | 215 |
| [L03982 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L227) | `H01189` | `prev` | `setDraft` | 231 |
| [L03983 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L291) | `H01183` | — | — | 291 |
| [L03984 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L374) | `H01183` | `e` | — | 374 |
| [L03985 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L392) | `H01183` | `e` | — | 392 |
| [L03986 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L414) | `H01183` | `e` | — | 414 |
| [L03987 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L438) | `H01183` | `e` | — | 438 |
| [L03988 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L451) | `H01183` | `description` | — | 454 |
| [L03989 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L472) | `H01183` | `item` | `[ { key: …, label: …, max: 1000000 }, { key: …, label: …, max: 1000000 }, { key: …, label: …, max: 10 }, ].map` | 494 |
| [L03990 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L485) | `H01183` | `e` | — | 485 |
| [L03991 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L523) | `H01183` | `item` | `HOST_CORE_FEATURES.map` | 547 |
| [L03992 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L582) | `H01183` | `[key, meta]` | `Object.entries(SUBSCRIPTION_FEATURE_META).map` | 637 |
| [L03993 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L620) | `H01183` | — | — | 620 |
| [L03994 PlanFormDialog.jsx](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L659) | `H01183` | — | — | 659 |
| [L03995 RevokeSubscriptionDialog.jsx](../../frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx#L54) | `H01192` | `key` | `(access.features &#124;&#124; []) .map` | 54 |
| [L03996 RevokeSubscriptionDialog.jsx](../../frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx#L63) | `H01192` | — | — | 63 |
| [L03997 RevokeSubscriptionDialog.jsx](../../frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx#L78) | `H01192` | — | — | 78 |
| [L03998 SubscriptionHistoryTable.jsx](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L37) | `H01193` | — | `useMemo` | 41 |
| [L03999 SubscriptionHistoryTable.jsx](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L46) | `H01193` | — | `useMemo` | 46 |
| [L04000 SubscriptionHistoryTable.jsx](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L76) | `H01193` | `e` | — | 79 |
| [L04001 SubscriptionHistoryTable.jsx](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L86) | `H01193` | — | — | 89 |
| [L04002 SubscriptionHistoryTable.jsx](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L100) | `H01193` | `e` | — | 103 |
| [L04003 SubscriptionHistoryTable.jsx](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L157) | `H01193` | `item` | `visible.map` | 229 |
| [L04004 SubscriptionHistoryTable.jsx](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L215) | `H01193` | — | — | 215 |
| [L04005 admin-plan-helpers.js](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L200) | `H01205` | `row` | `rows.filter` | 219 |
| [L04006 admin-plan-helpers.js](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L321) | `H01208` | `row` | `rows.filter` | 330 |
| [L04007 admin-plan-helpers.js](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L342) | `H01209` | `part` | `parts.slice(-2).map` | 342 |
| [L05330 FeatureUpgradeGate.jsx](../../frontend/src/components/subscription/FeatureUpgradeGate.jsx#L128) | `H01737` | `index` | `[0, 1, 2].map` | 134 |
| [L05331 FeatureUpgradeGate.jsx](../../frontend/src/components/subscription/FeatureUpgradeGate.jsx#L235) | `H01739` | `benefit` | `benefits.map` | 248 |
| [L05332 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L116) | `H01744` | — | `useState` | 116 |
| [L05333 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L148) | `H01744` | — | `useEffect` | 150 |
| [L05334 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L157) | `H01744` | — | `useEffect` | 167 |
| [L05335 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L161) | `H01744` | `result` | `request(…, { basePath, signal: controller.signal }) .then` | 161 |
| [L05336 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L162) | `H01744` | — | `request(…, { basePath, signal: controller.signal }) .then(result => setEnabled(result.enabled === true)) .catch` | 162 |
| [L05337 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L163) | `H01744` | — | — | 166 |
| [L05338 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L171) | `H01744` | — | `useEffect` | 176 |
| [L05339 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L180) | `H01744` | — | `useEffect` | 232 |
| [L05340 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L227) | `H01744` | `event` | `subscribeRealtime` | 227 |
| [L05341 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L228) | `H01744` | — | — | 231 |
| [L05342 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L240) | `H01744` | — | `useCallback` | 248 |
| [L05343 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L241) | `H01744` | `previous` | `setParams` | 247 |
| [L05344 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L267) | `H01744` | `plan` | `useCallback` | 302 |
| [L05345 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L289) | `H01744` | `previous` | `setParams` | 293 |
| [L05346 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L315) | `H01744` | `plan` | `useCallback` | 343 |
| [L05347 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L361) | `H01744` | `matchingPlan = null` | `useCallback` | 367 |
| [L05348 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L378) | `H01744` | — | `useCallback` | 414 |
| [L05349 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L424) | `H01744` | `plan` | `useCallback` | 433 |
| [L05350 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L442) | `H01744` | — | `useCallback` | 453 |
| [L05351 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L461) | `H01744` | — | `useCallback` | 472 |
| [L05352 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L480) | `H01744` | — | `useCallback` | 488 |
| [L05353 HostPlanCheckout.jsx](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L502) | `H01744` | `plan` | `useCallback` | 502 |
| [L05362 PlanFeatureList.jsx](../../frontend/src/components/subscription/PlanFeatureList.jsx#L32) | `H01759` | `[key, meta]` | `Object.entries(SUBSCRIPTION_FEATURE_META).map` | 51 |
| [L05375 SubscriptionPlanCard.jsx](../../frontend/src/components/subscription/SubscriptionPlanCard.jsx#L110) | `H01762` | `item` | `quotas.map` | 123 |
| [L05376 SubscriptionPlanCard.jsx](../../frontend/src/components/subscription/SubscriptionPlanCard.jsx#L137) | `H01762` | — | — | 137 |
| [L05377 SubscriptionSkeleton.jsx](../../frontend/src/components/subscription/SubscriptionSkeleton.jsx#L15) | `H01763` | `item` | `[0, 1].map` | 29 |
| [L05378 UpgradeConsultationCard.jsx](../../frontend/src/components/subscription/UpgradeConsultationCard.jsx#L53) | `H01764` | `[key, meta]` | `Object.entries(SUBSCRIPTION_FEATURE_META).map` | 75 |
| [L05379 feature-gate-config.js](../../frontend/src/components/subscription/feature-gate-config.js#L318) | `H01768` | `item` | `plans.filter` | 318 |
| [L05380 subscription-helpers.js](../../frontend/src/components/subscription/subscription-helpers.js#L81) | `H01776` | `[base]` | `Object.entries(HOST_FEATURE_ROUTES).find` | 81 |
| [L05381 subscription-helpers.js](../../frontend/src/components/subscription/subscription-helpers.js#L121) | `H01779` | `key` | `Object.keys(SUBSCRIPTION_FEATURE_META).filter` | 124 |
| [L06129 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L73) | `H02076` | `row` | `rows.map` | 73 |
| [L06130 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L80) | `H02077` | `row` | `rows.map` | 80 |
| [L06131 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L92) | `H02078` | `item` | `rows.map` | 114 |
| [L06132 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L107) | `H02078` | — | — | 107 |
| [L06133 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L145) | `H02079` | `event` | — | 145 |
| [L06134 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L156) | `H02079` | — | — | 156 |
| [L06135 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L185) | `H02081` | — | `useCommunityLive` | 185 |
| [L06136 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L185) | `H02081` | `value` | `setRevision` | 185 |
| [L06137 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L189) | `H02081` | — | `useEffect` | 189 |
| [L06138 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L189) | `H02081` | — | `setTimeout` | 189 |
| [L06139 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L189) | `H02081` | — | — | 189 |
| [L06140 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L191) | `H02081` | — | `useEffect` | 191 |
| [L06141 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L191) | `H02081` | `current` | `setOverview` | 191 |
| [L06142 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L191) | `H02081` | `data` | `adminApi.dashboard(controller.signal).then` | 191 |
| [L06143 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L191) | `H02081` | `error` | `adminApi.dashboard(controller.signal).then(data=>{if(!controller.signal.aborted)setOverview({loading:false,data,error:…,scope});}).catch` | 191 |
| [L06144 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L191) | `H02081` | `current` | `setOverview` | 191 |
| [L06145 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L191) | `H02081` | — | — | 191 |
| [L06146 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L193) | `H02081` | — | `useEffect` | 193 |
| [L06147 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L193) | `H02081` | `current` | `setList` | 193 |
| [L06148 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L193) | `H02081` | `data` | `adminApi.list(view,{q:query,role,unassigned:String(unassigned),page:String(page),size:…},controller.signal).then` | 193 |
| [L06149 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L193) | `H02081` | `error` | `adminApi.list(view,{q:query,role,unassigned:String(unassigned),page:String(page),size:…},controller.signal).then(data=>{if(!controller.signal.abor` | 193 |
| [L06150 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L193) | `H02081` | `current` | `setList` | 193 |
| [L06151 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L193) | `H02081` | — | — | 193 |
| [L06152 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L226) | `H02084` | `current` | `setList` | 230 |
| [L06153 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L228) | `H02084` | `row` | `current.data.content.map` | 228 |
| [L06154 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L232) | `H02084` | `value` | `setOverviewRevision` | 232 |
| [L06155 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L245) | `H02085` | `v` | `setRevision` | 245 |
| [L06156 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L249) | `H02081` | — | — | 249 |
| [L06157 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L249) | `H02081` | `value` | `setOverviewRevision` | 249 |
| [L06158 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L258) | `H02081` | `[label,value,hint,Icon,tone,to]` | `[ […,data?.totalAccounts,data?…:…,Users,…,…], […,data?.totalProperties,…,Building2,…,…], […,data?.pendingVerifications,…,Clock3,…,…], […,data?.una` | 258 |
| [L06159 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L262) | `H02081` | `item` | `data.roles.map` | 262 |
| [L06160 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L263) | `H02081` | `item` | `data.staff.slice(0,5).map` | 263 |
| [L06161 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L267) | `H02081` | `e` | — | 267 |
| [L06162 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L267) | `H02081` | `e` | — | 267 |
| [L06163 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L267) | `H02081` | `[key,label]` | `Object.entries(roleLabels).map` | 267 |
| [L06164 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L267) | `H02081` | `e` | — | 267 |
| [L06165 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L271) | `H02081` | — | — | 271 |
| [L06166 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L271) | `H02081` | — | — | 271 |
| [L06167 AdminDashboardPage.jsx](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L274) | `H02081` | — | — | 274 |
| [L06168 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L90) | `H02086` | `{ manual = false } = {}` | `useCallback` | 106 |
| [L06169 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L109) | `H02086` | — | `useEffect` | 111 |
| [L06170 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L112) | `H02086` | — | `useRealtime` | 112 |
| [L06171 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L258) | `H02086` | `h` | `hostRows.filter` | 258 |
| [L06172 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L284) | `H02086` | — | — | 284 |
| [L06173 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L304) | `H02086` | — | — | 304 |
| [L06174 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L320) | `H02086` | — | — | 320 |
| [L06175 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L382) | `H02086` | `item` | `[ { key: …, label: …, count: loaded ? plans.length : null }, { key: …, label: …, count: overview ? hostRows.length : null }, { key: …, label: …, c` | 396 |
| [L06176 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L391) | `H02086` | — | — | 391 |
| [L06177 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L406) | `H02086` | — | — | 406 |
| [L06178 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L426) | `H02086` | — | — | 426 |
| [L06179 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L428) | `H02086` | `host` | — | 431 |
| [L06180 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L435) | `H02086` | `idx` | `[0, 1].map` | 444 |
| [L06181 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L450) | `H02086` | `plan` | `plans.map` | 458 |
| [L06182 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L478) | `H02086` | — | — | 478 |
| [L06183 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L491) | `H02086` | — | — | 491 |
| [L06184 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L501) | `H02086` | — | — | 504 |
| [L06185 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L518) | `H02086` | — | — | 518 |
| [L06186 AdminHostPlansPage.jsx](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L525) | `H02086` | — | — | 525 |
| [L06187 StaffAccountForm.jsx](../../frontend/src/pages/admin/StaffAccountForm.jsx#L83) | `H02095` | `event` | — | 83 |
| [L06188 StaffAccountForm.jsx](../../frontend/src/pages/admin/StaffAccountForm.jsx#L87) | `H02095` | `event` | — | 87 |
| [L06303 HostDashboardPage.jsx](../../frontend/src/pages/host/HostDashboardPage.jsx#L66) | `H02128` | — | `useEffect` | 72 |
| [L06304 HostDashboardPage.jsx](../../frontend/src/pages/host/HostDashboardPage.jsx#L70) | `H02128` | `policy` | `hostApi.registrationEligibility(controller.signal).then` | 70 |
| [L06305 HostDashboardPage.jsx](../../frontend/src/pages/host/HostDashboardPage.jsx#L70) | `H02128` | `error` | `hostApi.registrationEligibility(controller.signal).then(policy=>{if(!controller.signal.aborted){setCanRegister(policy.canRegister);setEligibility(` | 70 |
| [L06306 HostDashboardPage.jsx](../../frontend/src/pages/host/HostDashboardPage.jsx#L71) | `H02128` | — | — | 71 |
| [L06307 HostDashboardPage.jsx](../../frontend/src/pages/host/HostDashboardPage.jsx#L81) | `H02128` | `p` | `properties.filter` | 81 |
| [L06308 HostDashboardPage.jsx](../../frontend/src/pages/host/HostDashboardPage.jsx#L245) | `H02128` | `v` | `recentViewings.map` | 257 |
| [L06309 HostDashboardPage.jsx](../../frontend/src/pages/host/HostDashboardPage.jsx#L273) | `H02128` | `property` | `properties.map` | 285 |
| [L06310 HostDashboardPage.jsx](../../frontend/src/pages/host/HostDashboardPage.jsx#L371) | `H02129` | — | `useEffect` | 380 |
| [L06311 HostDashboardPage.jsx](../../frontend/src/pages/host/HostDashboardPage.jsx#L374) | `H02129` | `data` | `hostApi.dashboard(controller.signal).then` | 376 |
| [L06312 HostDashboardPage.jsx](../../frontend/src/pages/host/HostDashboardPage.jsx#L376) | `H02129` | `error` | `hostApi.dashboard(controller.signal).then(data => { if (!controller.signal.aborted) setState({ loading: false, data, error: … }); }).catch` | 378 |
| [L06313 HostDashboardPage.jsx](../../frontend/src/pages/host/HostDashboardPage.jsx#L379) | `H02129` | — | — | 379 |
| [L06314 HostDashboardPage.jsx](../../frontend/src/pages/host/HostDashboardPage.jsx#L387) | `H02130` | `v` | `setRevision` | 387 |
| [L07684 StaffDashboardPage.jsx](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L43) | `H02533` | `item` | `data.queue.filter` | 43 |
| [L07685 StaffDashboardPage.jsx](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L51) | `H02533` | `[label, value, hint, Icon, tone, type]` | `metrics.map` | 51 |
| [L07686 StaffDashboardPage.jsx](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L51) | `H02533` | — | — | 51 |
| [L07687 StaffDashboardPage.jsx](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L52) | `H02533` | `[type,label]` | `[[…,…], ...Object.entries(types)].map` | 52 |
| [L07688 StaffDashboardPage.jsx](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L52) | `H02533` | — | — | 52 |
| [L07689 StaffDashboardPage.jsx](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L52) | `H02533` | `item` | `data.queue.filter` | 52 |
| [L07690 StaffDashboardPage.jsx](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L53) | `H02533` | `item` | `queue.map` | 53 |
| [L07691 StaffDashboardPage.jsx](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L54) | `H02533` | `item` | `data.activities.map` | 54 |
| [L07692 StaffDashboardPage.jsx](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L55) | `H02533` | `[label,value]` | `[[…, data.activeProperties], […, data.processedTasks], […, data.slaPercent == null ? … : …], […, data.averageResponseHours == null ? … : …]].map` | 55 |
| [L07693 StaffDashboardPage.jsx](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L55) | `H02533` | `item` | `data.activities.slice(0,6).map` | 55 |
| [L07927 admin.js](../../frontend/src/services/admin.js#L49) | `H02636` | `key` | `[…,…,…,…,…].every` | 49 |
| [L07928 admin.js](../../frontend/src/services/admin.js#L49) | `H02636` | `key` | `[…,…,…,…].every` | 49 |
| [L08478 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L33) | — | — | `test` | 77 |
| [L08479 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L79) | — | — | `test` | 91 |
| [L08480 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L93) | — | — | `test` | 117 |
| [L08481 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L106) | — | `h` | `filterHostRows(hosts, { query: …, typeFilter: … }).map` | 106 |
| [L08482 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L107) | — | `h` | `filterHostRows(hosts, { typeFilter: … }).map` | 107 |
| [L08483 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L110) | — | `h` | `hosts.map` | 110 |
| [L08484 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L115) | — | `r` | `filterHistoryRows(history, hostMap, { query: …, statusFilter: … }, now).map` | 115 |
| [L08485 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L116) | — | `r` | `filterHistoryRows(history, hostMap, { statusFilter: … }, now).map` | 116 |
| [L08486 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L119) | — | — | `test` | 159 |
| [L08487 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L161) | — | — | `test` | 231 |
| [L08488 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L177) | — | `o` | `options.some` | 177 |
| [L08489 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L178) | — | `o` | `options.some` | 178 |
| [L08490 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L179) | — | `o` | `options.some` | 179 |
| [L08491 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L180) | — | `o` | `options.some` | 180 |
| [L08492 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L181) | — | `o` | `options.some` | 181 |
| [L08493 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L184) | — | `h` | `filterHostRows(hosts, { typeFilter: … }).map` | 184 |
| [L08494 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L185) | — | `h` | `filterHostRows(hosts, { typeFilter: … }).map` | 185 |
| [L08495 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L186) | — | `h` | `filterHostRows(hosts, { typeFilter: … }).map` | 186 |
| [L08496 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L187) | — | `h` | `filterHostRows(hosts, { query: … }).map` | 187 |
| [L08497 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L188) | — | `h` | `filterHostRows(hosts, { query: … }).map` | 188 |
| [L08498 admin-host-plans.test.js](../../frontend/tests/admin-host-plans.test.js#L233) | — | — | `test` | 253 |
| [L08879 host-subscription.test.js](../../frontend/tests/host-subscription.test.js#L34) | — | — | `test` | 41 |
| [L08880 host-subscription.test.js](../../frontend/tests/host-subscription.test.js#L77) | — | — | `test` | 135 |
| [L08881 host-subscription.test.js](../../frontend/tests/host-subscription.test.js#L137) | — | — | `test` | 144 |
| [L08882 host-subscription.test.js](../../frontend/tests/host-subscription.test.js#L146) | — | — | `test` | 164 |
| [L08883 host-subscription.test.js](../../frontend/tests/host-subscription.test.js#L166) | — | — | `test` | 171 |
| [L08884 host-subscription.test.js](../../frontend/tests/host-subscription.test.js#L173) | — | — | `test` | 202 |
| [L08885 host-subscription.test.js](../../frontend/tests/host-subscription.test.js#L204) | — | — | `test` | 222 |
| [L08886 host-subscription.test.js](../../frontend/tests/host-subscription.test.js#L216) | — | `_, i` | `Array.from` | 216 |
| [L11887 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L29) | `H04526` | — | `useCallback` | 29 |
| [L11888 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L30) | `H04526` | `p` | `properties.find` | 30 |
| [L11889 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L31) | `H04526` | `v` | `host.data.viewings?.viewings.filter` | 31 |
| [L11890 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L31) | `H04526` | `v` | `requests?.filter` | 31 |
| [L11891 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L31) | `H04526` | `a, b` | `requests?.filter(v=>v.status===…).sort` | 31 |
| [L11892 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L32) | `H04526` | `p` | `host.data.properties?.records.filter` | 32 |
| [L11893 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L32) | `H04526` | `r` | `host.data.rooms?.rooms.filter` | 32 |
| [L11894 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L34) | `H04526` | — | — | 34 |
| [L11895 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L35) | `H04526` | — | — | 35 |
| [L11896 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L36) | `H04526` | — | — | 36 |
| [L11897 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L36) | `H04526` | `v` | `pending?.slice(0,3).map` | 36 |
| [L11898 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L37) | `H04526` | `stat, index` | `stats.map` | 37 |
| [L11899 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L38) | `H04526` | — | — | 38 |
| [L11900 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L38) | `H04526` | — | — | 38 |
| [L11901 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L38) | `H04526` | — | — | 38 |
| [L11902 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L39) | `H04526` | — | — | 39 |
| [L11903 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L39) | `H04526` | `p` | `records?.slice(0,2).map` | 39 |
| [L11904 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L40) | `H04526` | — | — | 40 |
| [L11905 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L41) | `H04526` | — | — | 41 |
| [L11906 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L41) | `H04526` | — | — | 41 |
| [L11907 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L41) | `H04526` | `p` | `[{propertyId:null,name:…},...properties].map` | 41 |
| [L11908 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L41) | `H04526` | — | — | 41 |
| [L11909 landlord-dashboard.tsx](../../mobile/src/components/host/landlord-dashboard.tsx#L41) | `H04526` | — | — | 41 |
| [L14153 HostPlanController.java](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L32) | `H06219` | `/*missing*/ u` | — | 32 |
| [L14154 HostPlanController.java](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L32) | `H06219` | `/*missing*/ u` | — | 32 |
| [L14251 AdminOverviewService.java](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L89) | `H07514` | `/*missing*/ role` | — | 89 |
| [L14252 AdminOverviewService.java](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L163) | `H07517` | — | — | 163 |
| [L14253 AdminOverviewService.java](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L207) | `H07521` | `/*missing*/ log` | — | 207 |
| [L14419 HostDashboardService.java](../../src/main/java/org/hlrcs/service/HostDashboardService.java#L59) | `H08038` | `/*missing*/ p` | — | 59 |
| [L14420 HostDashboardService.java](../../src/main/java/org/hlrcs/service/HostDashboardService.java#L61) | `H08038` | `/*missing*/ booking` | — | 63 |
| [L14432 HostPlanDescriptionService.java](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L137) | `H08049` | `/*missing*/ last` | — | 137 |
| [L14433 HostPlanPurchaseService.java](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L105) | `H08054` | `/*missing*/ status` | — | 105 |
| [L14434 HostPlanPurchaseService.java](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L113) | `H08054` | — | — | 113 |
| [L14435 HostPlanPurchaseService.java](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L117) | `H08054` | `/*missing*/ status` | — | 132 |
| [L14436 HostPlanPurchaseService.java](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L148) | `H08055` | — | — | 148 |
| [L14437 HostPlanPurchaseService.java](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L180) | `H08057` | `/*missing*/ status` | — | 185 |
| [L14438 HostPlanPurchaseService.java](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L181) | `H08057` | `/*missing*/ current` | — | 181 |
| [L14439 HostPlanPurchaseService.java](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L182) | `H08057` | `/*missing*/ current` | — | 185 |
| [L14440 HostPlanPurchaseService.java](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L212) | `H08058` | `/*missing*/ p` | — | 212 |
| [L14441 HostPlanPurchaseService.java](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L213) | `H08058` | — | — | 213 |
| [L14442 HostPlanPurchaseService.java](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L257) | `H08059` | `/*missing*/ status` | — | 260 |
| [L14443 HostPlanPurchaseService.java](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L258) | `H08059` | `/*missing*/ order` | — | 259 |
| [L14444 HostPlanPurchaseService.java](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L260) | `H08059` | `/*missing*/ order` | — | 260 |
| [L14445 HostPlanPurchaseService.java](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L271) | `H08060` | `/*missing*/ status` | — | 291 |
| [L14446 HostPlanService.java](../../src/main/java/org/hlrcs/service/HostPlanService.java#L117) | `H08072` | `/*missing*/ application` | — | 117 |
| [L14447 HostPlanService.java](../../src/main/java/org/hlrcs/service/HostPlanService.java#L162) | `H08076` | — | — | 162 |
| [L14448 HostPlanService.java](../../src/main/java/org/hlrcs/service/HostPlanService.java#L180) | `H08077` | — | — | 180 |
| [L14449 HostPlanService.java](../../src/main/java/org/hlrcs/service/HostPlanService.java#L182) | `H08077` | — | — | 182 |
| [L14450 HostPlanService.java](../../src/main/java/org/hlrcs/service/HostPlanService.java#L200) | `H08078` | `/*missing*/ s` | — | 200 |
| [L14451 HostPlanService.java](../../src/main/java/org/hlrcs/service/HostPlanService.java#L201) | `H08078` | `/*missing*/ s` | — | 201 |
| [L14452 HostPlanService.java](../../src/main/java/org/hlrcs/service/HostPlanService.java#L202) | `H08078` | `/*missing*/ s` | — | 203 |
| [L14453 HostPlanService.java](../../src/main/java/org/hlrcs/service/HostPlanService.java#L204) | `H08078` | `/*missing*/ end` | — | 204 |
| [L14454 HostPlanService.java](../../src/main/java/org/hlrcs/service/HostPlanService.java#L236) | `H08079` | — | — | 236 |
| [L14455 HostPlanService.java](../../src/main/java/org/hlrcs/service/HostPlanService.java#L295) | `H08082` | `/*missing*/ row` | — | 295 |
| [L14456 HostPlanService.java](../../src/main/java/org/hlrcs/service/HostPlanService.java#L323) | `H08084` | `/*missing*/ u` | — | 323 |
| [L15084 AdminOverviewTests.java](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L177) | `H09298` | `/*missing*/ entry` | — | 177 |
| [L15085 AdminOverviewTests.java](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L179) | `H09298` | `/*missing*/ entry` | — | 179 |
| [L15086 AdminOverviewTests.java](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L259) | `H09304` | `/*missing*/ line` | — | 259 |
| [L15087 AdminOverviewTests.java](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L286) | `H09304` | — | — | 286 |
| [L15088 AdminOverviewTests.java](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L287) | `H09304` | — | — | 287 |
| [L15181 HostDashboardTests.java](../../src/test/java/org/hlrcs/HostDashboardTests.java#L153) | `H09629` | `/*missing*/ row` | — | 153 |
| [L15182 HostDashboardTests.java](../../src/test/java/org/hlrcs/HostDashboardTests.java#L247) | `H09632` | — | — | 247 |
| [L15183 HostDashboardTests.java](../../src/test/java/org/hlrcs/HostDashboardTests.java#L430) | `H09642` | `/*missing*/ d` | — | 430 |
| [L15184 HostDashboardTests.java](../../src/test/java/org/hlrcs/HostDashboardTests.java#L549) | `H09647` | — | — | 549 |
| [L15185 HostDashboardTests.java](../../src/test/java/org/hlrcs/HostDashboardTests.java#L717) | `H09655` | — | — | 720 |
| [L15186 HostDashboardTests.java](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1044) | `H09673` | — | — | 1047 |
| [L15187 HostDashboardTests.java](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1275) | `H09686` | — | — | 1275 |
| [L15188 HostDashboardTests.java](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1481) | `H09698` | `/*missing*/ number` | — | 1481 |
| [L15189 HostDashboardTests.java](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1487) | `H09698` | — | — | 1487 |
| [L15190 HostDashboardTests.java](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1488) | `H09698` | — | — | 1488 |
| [L15191 HostDashboardTests.java](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1494) | `H09698` | `/*missing*/ response` | — | 1494 |
| [L15192 HostDashboardTests.java](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1661) | `H09706` | — | — | 1661 |
| [L15193 HostDashboardTests.java](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1663) | `H09706` | — | — | 1667 |
| [L15194 HostPlanPayOsTests.java](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L81) | `H09733` | `/*missing*/ call` | — | 89 |
| [L15195 HostPlanPayOsTests.java](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L90) | `H09733` | `/*missing*/ call` | — | 90 |
| [L15196 HostPlanPayOsTests.java](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L91) | `H09733` | `/*missing*/ call` | — | 97 |
| [L15614 HostPlanDescriptionServiceTests.java](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L53) | `H10284` | — | — | 53 |
| [L15615 HostPlanDescriptionServiceTests.java](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L67) | `H10285` | — | — | 67 |
| [L15616 HostPlanDescriptionServiceTests.java](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L74) | `H10286` | — | — | 74 |
| [L15617 HostPlanTransitionTests.java](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L106) | `H10293` | `/*missing*/ invocation` | — | 112 |

## Tham số truyền giữa các hàm

Chọn các lời gọi nội bộ phân giải được hoặc thao tác lưu, phát sự kiện và điều hướng. Không ghi giá trị literal của đối số.

| Trong hàm | Điểm gọi | Đối số rút gọn |
| --- | --- | --- |
| H00368 | [load](../../frontend/src/components/AdminServiceSummary.jsx#L40) | `c.signal` |
| H00368 | [useServiceLive](../../frontend/src/components/AdminServiceSummary.jsx#L41) | `load, apply` |
| H00369 | [serviceReviewApi.list](../../frontend/src/components/AdminServiceSummary.jsx#L32) | `signal` |
| H00369 | [serviceFeedbackApi.complaints](../../frontend/src/components/AdminServiceSummary.jsx#L32) | `…, signal` |
| H00604 | [planFeatures](../../frontend/src/components/HostPlanCard.jsx#L33) | `plan` |
| H00604 | [planLimits](../../frontend/src/components/HostPlanCard.jsx#L38) | `plan` |
| H00605 | [request](../../frontend/src/components/HostPlans.jsx#L54) | `…, { basePath: … }` |
| H00606 | [request](../../frontend/src/components/HostPlans.jsx#L56) | `…, { basePath: … }` |
| H00607 | [request](../../frontend/src/components/HostPlans.jsx#L58) | `…, { basePath: … }` |
| H00608 | [request](../../frontend/src/components/HostPlans.jsx#L60) | `…, { basePath: … }` |
| H00609 | [request](../../frontend/src/components/HostPlans.jsx#L68) | `… + (id ? … : …), { basePath: …, method: id ? … : …, body, }` |
| H00610 | [request](../../frontend/src/components/HostPlans.jsx#L77) | `… + encodeURIComponent(q), { basePath: … }` |
| H00611 | [request](../../frontend/src/components/HostPlans.jsx#L83) | `…, { basePath: … }` |
| H00612 | [request](../../frontend/src/components/HostPlans.jsx#L90) | `…, { basePath: …, method: …, body }` |
| H00613 | [request](../../frontend/src/components/HostPlans.jsx#L96) | `…, { basePath: …, method: … }` |
| H00614 | [useAuth](../../frontend/src/components/HostPlans.jsx#L111) | — |
| H00614 | [planApi.mine](../../frontend/src/components/HostPlans.jsx#L130) | — |
| H00614 | [load](../../frontend/src/components/HostPlans.jsx#L141) | — |
| H00614 | [useViewingUpdates](../../frontend/src/components/HostPlans.jsx#L148) | `user?.userId, load, […]` |
| H00614 | [useRealtime](../../frontend/src/components/HostPlans.jsx#L149) | `load, {types:[…],scopes:[…],enabled:user?.role===…,foreground:false}` |
| H00616 | [remainingHostQuota](../../frontend/src/components/HostPlans.jsx#L159) | `state.access, resource` |
| H00617 | [hasHostPlanFeature](../../frontend/src/components/HostPlans.jsx#L164) | `state.access, feature` |
| H00619 | [useHostPlan](../../frontend/src/components/HostPlans.jsx#L186) | — |
| H00619 | [resolveFeatureGateConfig](../../frontend/src/components/HostPlans.jsx#L192) | `{ path, feature }` |
| H00620 | [hostFeatureForPath](../../frontend/src/components/HostPlans.jsx#L212) | `path` |
| H00621 | [useHostPlan](../../frontend/src/components/HostPlans.jsx#L230) | — |
| H00621 | [useAuth](../../frontend/src/components/HostPlans.jsx#L231) | — |
| H00621 | [resolveFeatureGateConfig](../../frontend/src/components/HostPlans.jsx#L251) | `{ feature: unlockFeature }` |
| H00621 | [next.delete](../../frontend/src/components/HostPlans.jsx#L262) | `…` |
| H00621 | [next.delete](../../frontend/src/components/HostPlans.jsx#L263) | `…` |
| H00621 | [useHostPlanCheckout](../../frontend/src/components/HostPlans.jsx#L289) | `user?.role === …, plan?.reload, user?.userId, loadCatalog` |
| H00621 | [loadCatalog](../../frontend/src/components/HostPlans.jsx#L298) | — |
| H00621 | [useRealtime](../../frontend/src/components/HostPlans.jsx#L311) | `()=>{if(!inFlightRef.current)loadCatalog();}, {types:[…]}` |
| H00621 | [loadCatalog](../../frontend/src/components/HostPlans.jsx#L311) | — |
| H00621 | [loadCatalog](../../frontend/src/components/HostPlans.jsx#L324) | — |
| H00621 | [findPlansSupportingFeature](../../frontend/src/components/HostPlans.jsx#L334) | `visiblePlans, unlockFeature` |
| H00621 | [isFreePlan](../../frontend/src/components/HostPlans.jsx#L343) | `item` |
| H00621 | [shouldShowConsultationCard](../../frontend/src/components/HostPlans.jsx#L345) | `visiblePlans` |
| H00621 | [formatVndPrice](../../frontend/src/components/HostPlans.jsx#L420) | `lowestSupportingPrice` |
| H00621 | [isPlanCurrentForAccess](../../frontend/src/components/HostPlans.jsx#L462) | `item, plan?.access` |
| H00624 | [loadCatalog](../../frontend/src/components/HostPlans.jsx#L304) | — |
| H01157 | [isFreePlan](../../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx#L43) | `plan` |
| H01157 | [extractPlanFeatures](../../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx#L44) | `plan` |
| H01157 | [buildPlanQuotas](../../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx#L45) | `plan` |
| H01157 | [formatVndPrice](../../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx#L82) | `plan.price` |
| H01157 | [formatPlanCycle](../../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx#L85) | `plan` |
| H01158 | [todayVietnamIso](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L59) | — |
| H01158 | [maxGrantStartDateIso](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L62) | — |
| H01158 | [resolveAccessSummary](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L182) | `currentAccess` |
| H01158 | [computeGrantExpiryDate](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L184) | `startsOn, durationDays, selectedPlan?.type` |
| H01158 | [formatDateVi](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L188) | `expectedExpiryDate.toISOString()` |
| H01158 | [extractPlanFeatures](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L215) | `selectedPlan` |
| H01158 | [handleSelectHost](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L385) | `host` |
| H01158 | [initialsOf](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L388) | `host.name, host.email` |
| H01158 | [initialsOf](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L412) | `selectedHost.name, selectedHost.email` |
| H01158 | [handlePlanChange](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L468) | `e.target.value` |
| H01158 | [formatVndPrice](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L473) | `p.price` |
| H01158 | [formatGrantDateIso](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L570) | `startsOn` |
| H01158 | [formatGrantDateIso](../../frontend/src/components/admin-plans/AssignPlanDrawer.jsx#L659) | `startsOn` |
| H01175 | [buildHostPlanFilterOptions](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L245) | `rows, plans` |
| H01175 | [filterHostRows](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L257) | `rows, { query, typeFilter: activePlanFilter }` |
| H01175 | [resolveCompactHostStatus](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L408) | `host.access` |
| H01175 | [formatHostValidity](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L409) | `host.access` |
| H01175 | [initialsOf](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L417) | `host.name, host.email` |
| H01175 | [paginationRange](../../frontend/src/components/admin-plans/HostSubscriptionTable.jsx#L531) | `safePage, totalPages` |
| H01180 | [request](../../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx#L63) | `…, { basePath: …, method: …, body: facts, signal: controller.signal, }` |
| H01183 | [createInitialDraft](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L130) | `initialPlan` |
| H01183 | [serializeDraft](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L131) | `createInitialDraft(initialPlan)` |
| H01183 | [createInitialDraft](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L131) | `initialPlan` |
| H01183 | [validatePlanForm](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L143) | `draft` |
| H01183 | [serializeDraft](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L144) | `draft` |
| H01183 | [formatVndPrice](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L268) | `draft.price` |
| H01183 | [updateField](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L374) | `…, e.target.value` |
| H01183 | [updateField](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L392) | `…, e.target.value` |
| H01183 | [updateField](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L414) | `…, e.target.value` |
| H01183 | [updateField](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L438) | `…, e.target.value` |
| H01183 | [updateField](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L452) | `…, description` |
| H01183 | [updateLimit](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L485) | `item.key, e.target.value` |
| H01183 | [toggleFeature](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L620) | `key` |
| H01183 | [updateField](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L659) | `…, !draft.active` |
| H01187 | [updateField](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L196) | `field, null` |
| H01187 | [updateField](../../frontend/src/components/admin-plans/PlanFormDialog.jsx#L200) | `field, Number.isNaN(parsed) ? rawValue : parsed` |
| H01192 | [formatHostValidity](../../frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx#L52) | `access` |
| H01192 | [initialsOf](../../frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx#L110) | `host.name, host.email` |
| H01193 | [filterHistoryRows](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L46) | `rows, hostLookup, { query, statusFilter }` |
| H01193 | [resolveHistoryStatus](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L159) | `item` |
| H01193 | [formatDateVi](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L160) | `item.startsAt` |
| H01193 | [formatDateVi](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L161) | `item.expiresAt` |
| H01193 | [formatVndPrice](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L183) | `item.price` |
| H01193 | [formatDateVi](../../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx#L200) | `item.revokedAt` |
| H01198 | [todayVietnamIso](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L28) | `now` |
| H01200 | [formatDateVi](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L61) | `…` |
| H01204 | [normalizeText](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L177) | `access.name` |
| H01205 | [normalizeText](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L199) | `query` |
| H01205 | [normalizeText](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L212) | `access.name` |
| H01205 | [normalizeText](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L217) | `…` |
| H01207 | [formatDateVi](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L286) | `access?.startsAt` |
| H01207 | [formatDateVi](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L287) | `access?.expiresAt` |
| H01208 | [normalizeText](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L320) | `query` |
| H01208 | [resolveHistoryStatus](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L322) | `row, nowMs` |
| H01208 | [normalizeText](../../frontend/src/components/admin-plans/admin-plan-helpers.js#L326) | `…` |
| H01739 | [resolveIcon](../../frontend/src/components/subscription/FeatureUpgradeGate.jsx#L187) | `iconName` |
| H01739 | [formatCurrentAccessBadge](../../frontend/src/components/subscription/FeatureUpgradeGate.jsx#L188) | `currentAccess` |
| H01739 | [buildUpgradePlanUrl](../../frontend/src/components/subscription/FeatureUpgradeGate.jsx#L189) | `featureKey, screenKey` |
| H01739 | [resolveIcon](../../frontend/src/components/subscription/FeatureUpgradeGate.jsx#L236) | `benefit.iconName` |
| H01741 | [storageKeyFor](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L44) | `userId` |
| H01742 | [storageKeyFor](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L68) | `userId` |
| H01743 | [storageKeyFor](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L86) | `userId` |
| H01744 | [readStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L116) | `userId` |
| H01744 | [readStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L149) | `userId` |
| H01744 | [request](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L160) | `…, { basePath, signal: controller.signal }` |
| H01744 | [readOrder](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L226) | — |
| H01744 | [subscribeRealtime](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L227) | `{types:[…],scopes:[…]}, event=>{if(!event.resource_id&#124;&#124;String(event.resource_id)===String(activeCode))void readOrder();}` |
| H01744 | [readOrder](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L227) | — |
| H01744 | [next.delete](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L244) | `key` |
| H01744 | [isOrderPendingAndValid](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L253) | `currentOrder` |
| H01744 | [request](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L275) | `…, { basePath, method: …, body: { planId: plan.id, revision: plan.revision }, signal: controller.signal, }` |
| H01744 | [writeStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L284) | `userId, created.orderCode, plan.id` |
| H01744 | [matchesPlanOrder](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L322) | `currentOrder, plan, storedPending?.planId` |
| H01744 | [clearStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L335) | `userId` |
| H01744 | [clearUrlCheckoutParams](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L337) | — |
| H01744 | [confirmAndPay](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L342) | `plan` |
| H01744 | [request](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L392) | `…, { basePath }` |
| H01744 | [clearStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L398) | `userId` |
| H01744 | [clearStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L426) | `userId` |
| H01744 | [clearUrlCheckoutParams](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L430) | — |
| H01744 | [confirmAndPay](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L432) | `plan` |
| H01744 | [isOrderPendingAndValid](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L447) | `currentOrder` |
| H01744 | [clearStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L449) | `userId` |
| H01744 | [clearUrlCheckoutParams](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L451) | — |
| H01744 | [clearStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L467) | `userId` |
| H01744 | [clearUrlCheckoutParams](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L469) | — |
| H01744 | [clearStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L485) | `userId` |
| H01744 | [clearUrlCheckoutParams](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L487) | — |
| H01744 | [matchesPlanOrder](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L492) | `currentOrder, selectedPlan, storedPending?.planId` |
| H01744 | [matchesPlanOrder](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L502) | `currentOrder, plan, storedPending?.planId` |
| H01745 | [request](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L198) | `…, { basePath, signal: controller.signal }` |
| H01745 | [writeStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L203) | `userId, result.orderCode, storedPending?.planId ?? null` |
| H01745 | [clearStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L205) | `userId` |
| H01745 | [clearStoredPending](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L217) | `userId` |
| H01756 | [isOrderPendingAndValid](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L560) | `order` |
| H01756 | [formatVndPrice](../../frontend/src/components/subscription/HostPlanCheckout.jsx#L595) | `order.amount` |
| H01762 | [isFreePlan](../../frontend/src/components/subscription/SubscriptionPlanCard.jsx#L52) | `plan` |
| H01762 | [extractPlanFeatures](../../frontend/src/components/subscription/SubscriptionPlanCard.jsx#L53) | `plan` |
| H01762 | [buildPlanQuotas](../../frontend/src/components/subscription/SubscriptionPlanCard.jsx#L54) | `plan` |
| H01762 | [formatVndPrice](../../frontend/src/components/subscription/SubscriptionPlanCard.jsx#L103) | `plan.price` |
| H01762 | [formatPlanCycle](../../frontend/src/components/subscription/SubscriptionPlanCard.jsx#L106) | `plan` |
| H01767 | [resolveAccessSummary](../../frontend/src/components/subscription/feature-gate-config.js#L263) | `access, nowMs` |
| H01768 | [isFreePlan](../../frontend/src/components/subscription/feature-gate-config.js#L318) | `item` |
| H01768 | [extractPlanFeatures](../../frontend/src/components/subscription/feature-gate-config.js#L318) | `item` |
| H01781 | [isFreePlan](../../frontend/src/components/subscription/subscription-helpers.js#L146) | `plan` |
| H01786 | [formatDateVi](../../frontend/src/components/subscription/subscription-helpers.js#L240) | `access.expiresAt` |
| H01786 | [formatDateVi](../../frontend/src/components/subscription/subscription-helpers.js#L241) | `access.startsAt` |
| H01787 | [isFreePlan](../../frontend/src/components/subscription/subscription-helpers.js#L317) | `visiblePlans[0]` |
| H02077 | [date](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L80) | `row.createdAt` |
| H02078 | [date](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L112) | `item.createdAt` |
| H02081 | [useAuth](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L171) | — |
| H02081 | [useToast](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L172) | — |
| H02081 | [getAdminDashboardView](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L173) | `params` |
| H02081 | [useCommunityLive](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L185) | `…, ()=>{if([…,…].includes(view))setRevision(value=>value+1);}` |
| H02081 | [beginCommunityLoad](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L191) | `current, scope` |
| H02081 | [adminApi.dashboard](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L191) | `controller.signal` |
| H02081 | [failCommunityLoad](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L191) | `current, scope, error.message` |
| H02081 | [beginCommunityLoad](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L193) | `current, scope` |
| H02081 | [adminApi.list](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L193) | `view, {q:query,role,unassigned:String(unassigned),page:String(page),size:…}, controller.signal` |
| H02081 | [failCommunityLoad](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L193) | `current, scope, error.message` |
| H02081 | [date](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L248) | `data.fetchedAt` |
| H02081 | [count](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L254) | `data.activeAccounts` |
| H02081 | [count](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L258) | `value` |
| H02081 | [count](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L260) | `data.unassignedVerifications` |
| H02081 | [count](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L262) | `data.totalAccounts` |
| H02081 | [count](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L262) | `item.count` |
| H02081 | [count](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L263) | `item.assigned` |
| H02081 | [count](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L263) | `item.pending` |
| H02081 | [change](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L267) | `…, e.target.value` |
| H02081 | [change](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L267) | `…, e.target.value` |
| H02081 | [change](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L267) | `…, e.target.checked` |
| H02081 | [count](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L267) | `pageData.totalElements` |
| H02081 | [count](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L271) | `pageData.totalElements` |
| H02081 | [change](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L271) | `…, page-1` |
| H02081 | [change](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L271) | `…, page+1` |
| H02082 | [next.delete](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L201) | `key` |
| H02082 | [next.delete](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L201) | `…` |
| H02084 | [adminApi.changeAccountStatus](../../frontend/src/pages/admin/AdminDashboardPage.jsx#L225) | `statusChange.account.userId, statusChange.status` |
| H02086 | [planApi.list](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L95) | — |
| H02086 | [planApi.overview](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L95) | — |
| H02086 | [loadData](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L110) | — |
| H02086 | [useRealtime](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L112) | `()=>{if(!inFlightRef.current)loadData();}, {types:[…],scopes:[…,…]}` |
| H02086 | [loadData](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L112) | — |
| H02086 | [openGrantDrawer](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L284) | — |
| H02086 | [loadData](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L320) | `{ manual: true }` |
| H02086 | [loadData](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L406) | `{ manual: true }` |
| H02086 | [loadData](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L426) | `{ manual: true }` |
| H02089 | [extractPlanFeatures](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L132) | `plan` |
| H02091 | [planApi.save](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L161) | `planId, payload` |
| H02091 | [loadData](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L162) | — |
| H02092 | [planApi.grant](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L186) | `host.id, payload` |
| H02092 | [loadData](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L187) | — |
| H02093 | [planApi.save](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L210) | `toggleTarget.id, { ...toggleTarget, features: extractPlanFeatures(toggleTarget), active: !toggleTarget.active, }` |
| H02093 | [extractPlanFeatures](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L212) | `toggleTarget` |
| H02093 | [loadData](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L215) | — |
| H02094 | [planApi.revoke](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L244) | `host.id` |
| H02094 | [loadData](../../frontend/src/pages/admin/AdminHostPlansPage.jsx#L245) | — |
| H02096 | [adminApi.createStaff](../../frontend/src/pages/admin/StaffAccountForm.jsx#L53) | `{identifier: identifier.trim(), fullName: fullName.trim()}` |
| H02128 | [useAuth](../../frontend/src/pages/host/HostDashboardPage.jsx#L58) | — |
| H02128 | [useHostPlan](../../frontend/src/pages/host/HostDashboardPage.jsx#L59) | — |
| H02128 | [hostApi.registrationEligibility](../../frontend/src/pages/host/HostDashboardPage.jsx#L70) | `controller.signal` |
| H02128 | [money](../../frontend/src/pages/host/HostDashboardPage.jsx#L278) | `property.minimumPrice` |
| H02129 | [useAuth](../../frontend/src/pages/host/HostDashboardPage.jsx#L364) | — |
| H02129 | [hostApi.dashboard](../../frontend/src/pages/host/HostDashboardPage.jsx#L374) | `controller.signal` |
| H02533 | [useAuth](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L26) | — |
| H02533 | [useStaffLoad](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L27) | `…` |
| H02533 | [useCommunityLive](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L28) | `…, state.reload` |
| H02533 | [selectFilter](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L51) | `type` |
| H02533 | [selectFilter](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L52) | `type` |
| H02533 | [staffDate](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L53) | `item.createdAt` |
| H02533 | [staffDate](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L54) | `item.createdAt` |
| H02533 | [staffDate](../../frontend/src/pages/staff/StaffDashboardPage.jsx#L55) | `item.createdAt` |
| H02635 | [request](../../frontend/src/services/admin.js#L33) | `…, {basePath, method: …, body: values}` |
| H02636 | [request](../../frontend/src/services/admin.js#L49) | `…, {basePath,signal}` |
| H02637 | [page](../../frontend/src/services/admin.js#L59) | `await request(…,{basePath,signal})` |
| H02637 | [request](../../frontend/src/services/admin.js#L59) | `…, {basePath,signal}` |
| H02638 | [request](../../frontend/src/services/admin.js#L69) | `…, { basePath, method: …, body: {status}, }` |
| H04526 | [useAuth](../../mobile/src/components/host/landlord-dashboard.tsx#L28) | — |
| H04526 | [useHost](../../mobile/src/components/host/landlord-dashboard.tsx#L28) | — |
| H04526 | [useReducedMotionPreference](../../mobile/src/components/host/landlord-dashboard.tsx#L28) | — |
| H04526 | [roomCounts](../../mobile/src/components/host/landlord-dashboard.tsx#L32) | `rooms` |
| H04526 | [router.push](../../mobile/src/components/host/landlord-dashboard.tsx#L34) | `…` |
| H04526 | [router.push](../../mobile/src/components/host/landlord-dashboard.tsx#L36) | `{pathname:…,params:{propertyId:scope&#124;&#124;…,status:…}}` |
| H04526 | [router.push](../../mobile/src/components/host/landlord-dashboard.tsx#L38) | `…` |
| H04526 | [router.push](../../mobile/src/components/host/landlord-dashboard.tsx#L38) | `{pathname:…,params:{propertyId:scope&#124;&#124;…}}` |
| H04526 | [router.push](../../mobile/src/components/host/landlord-dashboard.tsx#L38) | `{pathname:…,params:{propertyId:scope&#124;&#124;…}}` |
| H04526 | [router.push](../../mobile/src/components/host/landlord-dashboard.tsx#L39) | `…` |
| H04527 | [router.push](../../mobile/src/components/host/landlord-dashboard.tsx#L33) | `…` |
| H04527 | [router.push](../../mobile/src/components/host/landlord-dashboard.tsx#L33) | `{pathname:…,params:{propertyId:scope&#124;&#124;…}}` |
| H04527 | [router.push](../../mobile/src/components/host/landlord-dashboard.tsx#L33) | `{pathname:…,params:{propertyId:scope&#124;&#124;…,status:…}}` |
| H04527 | [router.push](../../mobile/src/components/host/landlord-dashboard.tsx#L33) | `{pathname:…,params:{propertyId:scope&#124;&#124;…,status:…}}` |
| H06054 | [plans.has](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L49) | `auth.getCurrentUser().getUserId(), Feature.E_INVOICE` |
| H06054 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L49) | — |
| H06054 | [plans.require](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L50) | `auth.getCurrentUser().getUserId(), feature` |
| H06054 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java#L50) | — |
| H06056 | [plans.ensureFree](../../src/main/java/org/hlrcs/configuration/HostPlanDefaults.java#L17) | — |
| H06085 | [service.overview](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L39) | — |
| H06086 | [service.accounts](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L49) | `q, role, page, size` |
| H06087 | [staffAccounts.create](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L65) | `principal.getUser(), request` |
| H06088 | [service.changeAccountStatus](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L82) | `principal.getUser(), userId, UserStatus.valueOf(request.status())` |
| H06089 | [service.assignments](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L93) | `q, unassigned, page, size` |
| H06090 | [service.activities](../../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L103) | `page, size` |
| H06201 | [service.getDashboard](../../src/main/java/org/hlrcs/controller/HostDashboardController.java#L41) | — |
| H06202 | [service.getPostTemplateProperties](../../src/main/java/org/hlrcs/controller/HostDashboardController.java#L56) | — |
| H06219 | [users.findByRoleAndStatusOrderByUserIdAsc](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L32) | `org.hlrcs.entity.enums.UserRole.ROOM_HOST, org.hlrcs.entity.enums.UserStatus.ACTIVE` |
| H06220 | [plans.allPlans](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L42) | — |
| H06221 | [plans.accessStatus](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L54) | `auth.getCurrentUser().getUserId()` |
| H06221 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L54) | — |
| H06222 | [plans.overview](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L64) | — |
| H06223 | [plans.allPlans](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L74) | — |
| H06224 | [plans.save](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L84) | `null, input` |
| H06225 | [descriptions.generate](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L98) | `facts` |
| H06226 | [plans.save](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L109) | `id, input` |
| H06227 | [plans.access](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L120) | `id` |
| H06227 | [plans.history](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L120) | `id` |
| H06228 | [plans.grant](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L131) | `id, input.planId(), input.durationDays(), input.note(), input.startsOn()` |
| H06229 | [plans.revoke](../../src/main/java/org/hlrcs/controller/HostPlanController.java#L142) | `id` |
| H06230 | [purchases.checkout](../../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L42) | — |
| H06231 | [purchases.start](../../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L58) | `input.planId(), input.revision()` |
| H06232 | [purchases.status](../../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L74) | `orderCode` |
| H06233 | [purchases.webhook](../../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L87) | `payload` |
| H07511 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L54) | — |
| H07514 | [requireAdmin](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L88) | — |
| H07514 | [users.countByRole](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L89) | `role` |
| H07514 | [users.findByRoleAndStatusOrderByUserIdAsc](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L91) | `UserRole.STAFF, status` |
| H07514 | [registrations.countByAssignedStaff_UserId](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L92) | `user.getUserId()` |
| H07514 | [registrations.countByAssignedStaff_UserIdAndStatus](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L92) | `user.getUserId(), RegistrationStatus.PENDING` |
| H07514 | [users.countByStatus](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L93) | `UserStatus.ACTIVE` |
| H07514 | [registrations.countByStatus](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L93) | `RegistrationStatus.PENDING` |
| H07514 | [registrations.countByAssignedStaffIsNullAndStatus](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L93) | `RegistrationStatus.PENDING` |
| H07514 | [registrations.findAdminAssignments](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L94) | `…, false, PageRequest.of(0, 6)` |
| H07514 | [activityRows](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L94) | `0, 6` |
| H07515 | [requireAdmin](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L106) | — |
| H07515 | [users.findAdminAccounts](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L108) | `selected, search(q), page(page, size)` |
| H07515 | [search](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L108) | `q` |
| H07515 | [page](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L108) | `page, size` |
| H07516 | [lockAccount](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L130) | `Math.min(adminId, userId)` |
| H07516 | [lockAccount](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L131) | `Math.max(adminId, userId)` |
| H07516 | [realtime.record](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L142) | `…, …, java.util.List.of(…)` |
| H07516 | [realtime.record](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L142) | `…, …, java.util.List.of(…)` |
| H07516 | [logs.save](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L143) | `…` |
| H07516 | [account](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L150) | `target` |
| H07517 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L162) | `userId` |
| H07519 | [requireAdmin](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L186) | — |
| H07519 | [registrations.findAdminAssignments](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L186) | `search(q), unassigned, page(page, size)` |
| H07519 | [search](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L186) | `q` |
| H07519 | [page](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L186) | `page, size` |
| H07520 | [requireAdmin](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L196) | — |
| H07520 | [page](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L196) | `page, size` |
| H07520 | [activityRows](../../src/main/java/org/hlrcs/service/AdminOverviewService.java#L196) | `page, size` |
| H08037 | [accommodations.shareableProperties](../../src/main/java/org/hlrcs/service/HostDashboardService.java#L44) | `authService.getCurrentUser().getUserId()` |
| H08037 | [authService.getCurrentUser](../../src/main/java/org/hlrcs/service/HostDashboardService.java#L44) | — |
| H08038 | [authService.getCurrentUser](../../src/main/java/org/hlrcs/service/HostDashboardService.java#L57) | — |
| H08038 | [properties.dashboardRows](../../src/main/java/org/hlrcs/service/HostDashboardService.java#L58) | `ownerId` |
| H08038 | [bookings.findTop5ByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/service/HostDashboardService.java#L60) | `ownerId` |
| H08038 | [rooms.inventoryCounts](../../src/main/java/org/hlrcs/service/HostDashboardService.java#L64) | `ownerId` |
| H08038 | [bookings.countByRoomType_Property_Owner_UserIdAndStatus](../../src/main/java/org/hlrcs/service/HostDashboardService.java#L67) | `ownerId, BookingStatus.PENDING` |
| H08038 | [registrations.countByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/service/HostDashboardService.java#L68) | `ownerId, RegistrationStatus.PENDING` |
| H08048 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L90) | — |
| H08048 | [gateway.enabled](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L94) | — |
| H08048 | [reserveRequest](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L97) | `user.getUserId()` |
| H08048 | [gateway.describePlan](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L100) | `INSTRUCTIONS, json.writeValueAsString(facts), SCHEMA` |
| H08048 | [unavailable](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L104) | — |
| H08048 | [invalidDescription](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L105) | — |
| H08048 | [gateway.answer](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L107) | `response.body()` |
| H08048 | [invalidDescription](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L108) | — |
| H08048 | [invalidDescription](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L113) | — |
| H08048 | [unavailable](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L120) | — |
| H08048 | [invalidDescription](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L122) | — |
| H08048 | [unavailable](../../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java#L124) | — |
| H08053 | [payOs.enabled](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L88) | — |
| H08054 | [payOs.enabled](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L101) | — |
| H08054 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L104) | — |
| H08054 | [reserve](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L105) | `host, planId, revision` |
| H08054 | [view](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L106) | `order` |
| H08054 | [payOs.create](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L111) | `order.getOrderCode(), order.getAmount(), order.getExpiresAt()` |
| H08054 | [payOs.lookup](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L113) | `order.getOrderCode()` |
| H08054 | [apply](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L114) | `order.getOrderCode(), link` |
| H08054 | [status](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L115) | `order.getOrderCode()` |
| H08054 | [purchases.lockByOrderCode](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L118) | `order.getOrderCode()` |
| H08054 | [matches](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L119) | `current, payment.link()` |
| H08054 | [payOsMismatch](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L119) | — |
| H08054 | [view](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L131) | `current` |
| H08055 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L144) | — |
| H08055 | [canPurchase](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L145) | `user` |
| H08055 | [unavailableHost](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L145) | — |
| H08055 | [purchases.findByOrderCodeAndHostId](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L146) | `orderCode, user.getUserId()` |
| H08056 | [payOs.verifyWebhook](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L160) | `payload` |
| H08056 | [reconcile](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L164) | `orderCode` |
| H08057 | [payOs.enabled](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L176) | — |
| H08057 | [purchases.findTop10ByStatusAndNextCheckAtLessThanEqualOrderByNextCheckAtAsc](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L178) | `Status.OPEN, now` |
| H08057 | [purchases.lockByOrderCode](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L180) | `orderCode` |
| H08057 | [reconcile](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L188) | `orderCode` |
| H08058 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L206) | `host` |
| H08058 | [canPurchase](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L207) | `owner` |
| H08058 | [unavailableHost](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L207) | — |
| H08058 | [purchases.findFirstByHostIdAndPlanIdAndStatusOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L209) | `host, planId, Status.OPEN` |
| H08058 | [purchases.saveAndFlush](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L242) | `order` |
| H08059 | [payOs.lookup](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L252) | `orderCode` |
| H08059 | [apply](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L254) | `orderCode, verified.get()` |
| H08059 | [purchases.lockByOrderCode](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L257) | `orderCode` |
| H08059 | [realtime.record](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L260) | `…, order.getOrderCode(), java.util.List.of(… + order.getHostId())` |
| H08060 | [purchases.lockByOrderCode](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L273) | `orderCode` |
| H08060 | [matches](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L277) | `purchase, verified` |
| H08060 | [payOsMismatch](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L277) | — |
| H08060 | [recordPayment](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L285) | `purchase, verified` |
| H08060 | [closeUnpaid](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L286) | `purchase, verified, Status.CANCELLED` |
| H08060 | [closeUnpaid](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L287) | `purchase, verified, Status.EXPIRED` |
| H08060 | [realtime.record](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L290) | `…, purchase.getOrderCode(), java.util.List.of(… + purchase.getHostId())` |
| H08061 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L307) | `purchase.getHostId()` |
| H08061 | [canPurchase](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L308) | `host` |
| H08061 | [subscriptions.activatePurchase](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L315) | `purchase, now` |
| H08064 | [PayOsClient.checkoutUrl](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L352) | `order.getPaymentLinkId()` |
| H08064 | [banks.findByBin](../../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java#L356) | `order.getBankBin()` |
| H08068 | [realtime.record](../../src/main/java/org/hlrcs/service/HostPlanService.java#L33) | `…, owner, List.of(… + owner, …)` |
| H08068 | [roomRealtime.entitlement](../../src/main/java/org/hlrcs/service/HostPlanService.java#L33) | `owner` |
| H08070 | [access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L80) | `host` |
| H08070 | [propertyUsage](../../src/main/java/org/hlrcs/service/HostPlanService.java#L80) | `host` |
| H08071 | [freeAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L95) | — |
| H08071 | [freeAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L97) | — |
| H08071 | [subscriptions.effective](../../src/main/java/org/hlrcs/service/HostPlanService.java#L99) | `host, now, org.springframework.data.domain.PageRequest.of(0, 1)` |
| H08071 | [legacyAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L100) | `user, now` |
| H08071 | [freeAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L101) | — |
| H08072 | [freeAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L114) | — |
| H08072 | [hostApplications.findByUser_UserId](../../src/main/java/org/hlrcs/service/HostPlanService.java#L116) | `host.getUserId()` |
| H08072 | [subscriptions.existsByHostIdAndStartsAtLessThanEqual](../../src/main/java/org/hlrcs/service/HostPlanService.java#L120) | `host.getUserId(), now` |
| H08072 | [freeAccess](../../src/main/java/org/hlrcs/service/HostPlanService.java#L120) | — |
| H08073 | [access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L130) | `host` |
| H08074 | [has](../../src/main/java/org/hlrcs/service/HostPlanService.java#L138) | `host, feature` |
| H08076 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L156) | `…` |
| H08076 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L157) | `…` |
| H08076 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L158) | `…` |
| H08076 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L160) | `…` |
| H08076 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L161) | `…` |
| H08076 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L162) | `…` |
| H08076 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L163) | `…` |
| H08076 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L164) | `…` |
| H08076 | [applyFreeQuotaDefaults](../../src/main/java/org/hlrcs/service/HostPlanService.java#L167) | `p` |
| H08076 | [plans.saveAndFlush](../../src/main/java/org/hlrcs/service/HostPlanService.java#L168) | `p` |
| H08076 | [realtime.record](../../src/main/java/org/hlrcs/service/HostPlanService.java#L168) | `…, saved.getId(), List.of(…, …)` |
| H08077 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/HostPlanService.java#L180) | `host` |
| H08077 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L180) | `…` |
| H08077 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L181) | `…` |
| H08077 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L182) | `…` |
| H08077 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L184) | `…` |
| H08077 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L185) | `…` |
| H08077 | [subscriptions.findByHostIdAndRevokedAtIsNull](../../src/main/java/org/hlrcs/service/HostPlanService.java#L187) | `host` |
| H08077 | [deadlines.schedule](../../src/main/java/org/hlrcs/service/HostPlanService.java#L187) | `old` |
| H08077 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/HostPlanService.java#L188) | — |
| H08077 | [subscriptions.saveAndFlush](../../src/main/java/org/hlrcs/service/HostPlanService.java#L188) | `s` |
| H08077 | [deadlines.schedule](../../src/main/java/org/hlrcs/service/HostPlanService.java#L188) | `s` |
| H08077 | [planChanged](../../src/main/java/org/hlrcs/service/HostPlanService.java#L188) | `host` |
| H08077 | [events.publishEvent](../../src/main/java/org/hlrcs/service/HostPlanService.java#L188) | `new ViewingUpdates.Changed(host)` |
| H08077 | [access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L188) | `host` |
| H08078 | [subscriptions.findByHostIdAndRevokedAtIsNull](../../src/main/java/org/hlrcs/service/HostPlanService.java#L199) | `host` |
| H08078 | [subscriptions.saveAndFlush](../../src/main/java/org/hlrcs/service/HostPlanService.java#L221) | `subscription` |
| H08078 | [deadlines.schedule](../../src/main/java/org/hlrcs/service/HostPlanService.java#L222) | `saved` |
| H08078 | [planChanged](../../src/main/java/org/hlrcs/service/HostPlanService.java#L222) | `host` |
| H08078 | [planChanged](../../src/main/java/org/hlrcs/service/HostPlanService.java#L223) | `host` |
| H08078 | [events.publishEvent](../../src/main/java/org/hlrcs/service/HostPlanService.java#L223) | `new ViewingUpdates.Changed(host)` |
| H08079 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/HostPlanService.java#L236) | `host` |
| H08079 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L236) | `…` |
| H08079 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/HostPlanService.java#L238) | — |
| H08079 | [access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L239) | `host` |
| H08079 | [subscriptions.findByHostIdAndRevokedAtIsNull](../../src/main/java/org/hlrcs/service/HostPlanService.java#L240) | `host` |
| H08079 | [deadlines.schedule](../../src/main/java/org/hlrcs/service/HostPlanService.java#L244) | `subscription` |
| H08079 | [subscriptions.save](../../src/main/java/org/hlrcs/service/HostPlanService.java#L256) | `revoked` |
| H08079 | [planChanged](../../src/main/java/org/hlrcs/service/HostPlanService.java#L259) | `host` |
| H08079 | [events.publishEvent](../../src/main/java/org/hlrcs/service/HostPlanService.java#L259) | `new ViewingUpdates.Changed(host)` |
| H08079 | [access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L260) | `host` |
| H08080 | [subscriptions.findTop50ByHostIdOrderByIdDesc](../../src/main/java/org/hlrcs/service/HostPlanService.java#L269) | `host` |
| H08081 | [plans.findByCode](../../src/main/java/org/hlrcs/service/HostPlanService.java#L276) | `…` |
| H08082 | [plans.findByCode](../../src/main/java/org/hlrcs/service/HostPlanService.java#L290) | `…` |
| H08082 | [applyFreeQuotaDefaults](../../src/main/java/org/hlrcs/service/HostPlanService.java#L292) | `existing.get()` |
| H08082 | [applyFreeQuotaDefaults](../../src/main/java/org/hlrcs/service/HostPlanService.java#L303) | `plan` |
| H08082 | [plans.saveAndFlush](../../src/main/java/org/hlrcs/service/HostPlanService.java#L304) | `plan` |
| H08084 | [users.findByRoleAndStatusOrderByUserIdAsc](../../src/main/java/org/hlrcs/service/HostPlanService.java#L323) | `UserRole.ROOM_HOST, UserStatus.ACTIVE` |
| H08084 | [access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L323) | `u.getUserId()` |
| H08084 | [subscriptions.findTop500ByOrderByIdDesc](../../src/main/java/org/hlrcs/service/HostPlanService.java#L323) | — |
| H08085 | [access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L333) | `owner` |
| H08085 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L335) | `… + limit + …` |
| H08086 | [access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L345) | `owner` |
| H08086 | [propertyUsage](../../src/main/java/org/hlrcs/service/HostPlanService.java#L346) | `owner` |
| H08087 | [canCreateProperty](../../src/main/java/org/hlrcs/service/HostPlanService.java#L355) | `owner` |
| H08087 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L355) | `…` |
| H08088 | [registrations.countNewPropertyReservations](../../src/main/java/org/hlrcs/service/HostPlanService.java#L365) | `owner` |
| H08089 | [realtime.record](../../src/main/java/org/hlrcs/service/HostPlanService.java#L373) | `…, owner, List.of(… + owner)` |
| H08089 | [events.publishEvent](../../src/main/java/org/hlrcs/service/HostPlanService.java#L374) | `new ViewingUpdates.Changed(owner)` |
| H08090 | [access](../../src/main/java/org/hlrcs/service/HostPlanService.java#L382) | `owner` |
| H08090 | [bad](../../src/main/java/org/hlrcs/service/HostPlanService.java#L382) | `… + limit + …` |
| H09290 | [account](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L57) | `UserRole.ADMIN` |
| H09290 | [account](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L57) | `UserRole.STAFF` |
| H09290 | [account](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L57) | `UserRole.ROOM_HOST` |
| H09290 | [account](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L57) | `UserRole.USER` |
| H09291 | [users.saveAndFlush](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L66) | `…` |
| H09292 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L82) | `actor` |
| H09292 | [client.send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L83) | `request.GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09293 | [get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L88) | `null, path` |
| H09293 | [get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L88) | `actor, path` |
| H09293 | [get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L88) | `admin, path` |
| H09293 | [users.saveAndFlush](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L90) | `admin` |
| H09293 | [get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L90) | `admin, …` |
| H09294 | [registrations.saveAndFlush](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L94) | `…` |
| H09294 | [get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L95) | `admin, …` |
| H09294 | [users.countByStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L96) | `UserStatus.ACTIVE` |
| H09294 | [registrations.countByStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L97) | `RegistrationStatus.PENDING` |
| H09294 | [registrations.countByAssignedStaffIsNullAndStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L97) | `RegistrationStatus.PENDING` |
| H09295 | [get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L102) | `admin, … + prefix + …` |
| H09295 | [get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L103) | `admin, …` |
| H09295 | [get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L103) | `admin, …` |
| H09295 | [get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L103) | `admin, …` |
| H09295 | [get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L104) | `admin, … + prefix + …` |
| H09296 | [changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L110) | `null, target, inactive` |
| H09296 | [changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L112) | `actor, target, inactive` |
| H09296 | [changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L114) | `admin, admin.getUserId(), inactive` |
| H09296 | [changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L115) | `admin, Integer.MAX_VALUE, inactive` |
| H09296 | [changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L117) | `admin, target, invalid` |
| H09296 | [account](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L121) | `UserRole.ADMIN` |
| H09296 | [changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L122) | `admin, otherAdmin.getUserId(), inactive` |
| H09296 | [changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L123) | `otherAdmin, target, inactive` |
| H09297 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L128) | `member` |
| H09297 | [users.saveAndFlush](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L130) | `member` |
| H09297 | [changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L131) | `admin, member.getUserId(), …status\…ACTIVE\…` |
| H09297 | [profile](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L132) | `oldToken` |
| H09298 | [users.saveAndFlush](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L139) | `member` |
| H09298 | [login](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L140) | `member, password` |
| H09298 | [profile](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L147) | `oldToken` |
| H09298 | [profile](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L148) | `legacyToken` |
| H09298 | [changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L152) | `admin, target, deactivate` |
| H09298 | [get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L159) | `admin, … + member.getEmail()` |
| H09298 | [changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L161) | `admin, target, deactivate` |
| H09298 | [profile](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L162) | `oldToken` |
| H09298 | [login](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L163) | `member, password` |
| H09298 | [changeStatus](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L166) | `admin, target, …status\…ACTIVE\…` |
| H09298 | [profile](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L169) | `oldToken` |
| H09298 | [profile](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L170) | `legacyToken` |
| H09298 | [login](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L171) | `member, password` |
| H09298 | [profile](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L173) | `json.readTree(newLogin.body()).path(…).path(…).asString()` |
| H09298 | [logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L175) | `…, target` |
| H09298 | [logs.findVisibleForVerificationStaff](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L178) | `staff.getUserId()` |
| H09299 | [request](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L189) | `… + userId + …` |
| H09299 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L190) | `actor` |
| H09299 | [client.send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L191) | `request.header(…, …).method(…, HttpRequest.BodyPublishers.ofString(body)).build(), HttpResponse.BodyHandlers.ofString()` |
| H09300 | [client.send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L203) | `request(…).header(…, …).POST(HttpRequest.BodyPublishers.ofString(body)).build(), HttpResponse.BodyHandlers.ofString()` |
| H09300 | [request](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L203) | `…` |
| H09301 | [client.send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L214) | `request(…).header(…, … + token).GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09301 | [request](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L214) | `…` |
| H09303 | [registrations.saveAndFlush](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L230) | `…` |
| H09303 | [registrations.saveAndFlush](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L231) | `…` |
| H09303 | [get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L232) | `admin, … + prefix + …` |
| H09303 | [get](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L234) | `admin, … + prefix` |
| H09304 | [createStaff](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L241) | `null, payload` |
| H09304 | [createStaff](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L242) | `staff, payload` |
| H09304 | [createStaff](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L243) | `admin, Map.of(…, …)` |
| H09304 | [createStaff](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L246) | `admin, payload` |
| H09304 | [users.findByEmail](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L263) | `email` |
| H09304 | [logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L266) | `…, account.getUserId()` |
| H09304 | [createStaff](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L269) | `admin, payload` |
| H09304 | [login](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L272) | `account, temporary` |
| H09304 | [profile](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L277) | `token` |
| H09304 | [send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L278) | `…, …, token, null` |
| H09304 | [send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L279) | `…, …, token, Map.of(…, …)` |
| H09304 | [send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L281) | `…, endpoint, token, Map.of(…, temporary, …, …)` |
| H09304 | [send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L282) | `…, endpoint, token, Map.of(…, temporary, …, temporary)` |
| H09304 | [send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L286) | `…, endpoint, token, rotation` |
| H09304 | [send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L287) | `…, endpoint, token, rotation` |
| H09304 | [profile](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L292) | `token` |
| H09304 | [login](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L293) | `account, temporary` |
| H09304 | [login](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L294) | `account, …` |
| H09304 | [send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L298) | `…, …, newSession.path(…).asString(), null` |
| H09305 | [sms.send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L304) | `eq(phone), any()` |
| H09305 | [createStaff](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L305) | `admin, Map.of(…, …)` |
| H09305 | [send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L314) | `…, …, null, Map.of(…, …, …, password)` |
| H09305 | [createStaff](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L316) | `admin, Map.of(…, phone)` |
| H09305 | [createStaff](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L321) | `admin, Map.of(…, email)` |
| H09305 | [users.existsByEmail](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L322) | `email` |
| H09306 | [send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L333) | `…, …, actor == null ? null : tokens.generateTokenFromUser(actor), payload` |
| H09306 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L333) | `actor` |
| H09307 | [request](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L343) | `path` |
| H09307 | [client.send](../../src/test/java/org/hlrcs/AdminOverviewTests.java#L348) | `builder.method(method, publisher).build(), HttpResponse.BodyHandlers.ofString()` |
| H09622 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L42) | `…` |
| H09622 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L44) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09623 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L53) | `…` |
| H09623 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L57) | `request, HttpResponse.BodyHandlers.ofString()` |
| H09624 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L66) | `…` |
| H09624 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L68) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09626 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L80) | `HttpRequest.newBuilder(uri(path + …)).GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09626 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L80) | `path + …` |
| H09626 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L81) | `account(UserRole.USER)` |
| H09626 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L81) | `UserRole.USER` |
| H09626 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L82) | `HttpRequest.newBuilder(uri(path + …)).header(…, … + user).GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09626 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L82) | `path + …` |
| H09626 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L84) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09626 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L84) | `path + …` |
| H09626 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L84) | `account(UserRole.STAFF)` |
| H09626 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L84) | `UserRole.STAFF` |
| H09626 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L86) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09626 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L86) | `path + test.get(…)` |
| H09627 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L92) | `…` |
| H09627 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L97) | `unauthenticated.build(), HttpResponse.BodyHandlers.ofString()` |
| H09627 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L99) | `account(UserRole.USER)` |
| H09627 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L99) | `UserRole.USER` |
| H09627 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L101) | `applicant.build(), HttpResponse.BodyHandlers.ofString()` |
| H09628 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L109) | `UserRole.ROOM_HOST` |
| H09628 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L109) | `owner` |
| H09628 | [registrations.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L110) | `…` |
| H09628 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L110) | — |
| H09628 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L111) | `Property.builder().owner(owner).registration(registration).name(…).status(…).build()` |
| H09628 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L112) | `…` |
| H09628 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L113) | `…` |
| H09628 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L114) | `Property.builder().owner(account(UserRole.ROOM_HOST)).name(…).status(…).build()` |
| H09628 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L114) | `UserRole.ROOM_HOST` |
| H09628 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L115) | `RoomType.builder().property(other).roomType(…).price(new BigDecimal(…)).build()` |
| H09628 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L116) | `a.getRoomTypeId(), …, …` |
| H09628 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L116) | `b.getRoomTypeId(), …, …` |
| H09628 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L116) | `a.getRoomTypeId(), …, …` |
| H09628 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L116) | `b.getRoomTypeId(), …, …` |
| H09628 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L116) | `a.getRoomTypeId(), …, …` |
| H09628 | [createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L117) | `null, property.getPropertyId(), rows` |
| H09628 | [createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L118) | `token(account(UserRole.USER)), property.getPropertyId(), rows` |
| H09628 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L118) | `account(UserRole.USER)` |
| H09628 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L118) | `UserRole.USER` |
| H09628 | [createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L119) | `token(account(UserRole.ROOM_HOST)), property.getPropertyId(), rows` |
| H09628 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L119) | `account(UserRole.ROOM_HOST)` |
| H09628 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L119) | `UserRole.ROOM_HOST` |
| H09628 | [createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L120) | `jwt, property.getPropertyId(), rows` |
| H09628 | [createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L123) | `jwt, property.getPropertyId(), rows` |
| H09628 | [physicalRooms.countByProperty_PropertyId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L123) | `property.getPropertyId()` |
| H09628 | [createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L124) | `jwt, property.getPropertyId(), …` |
| H09628 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L124) | `a.getRoomTypeId(), …, …` |
| H09628 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L124) | `foreign.getRoomTypeId(), …, …` |
| H09628 | [createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L125) | `jwt, property.getPropertyId(), …` |
| H09628 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L125) | `a.getRoomTypeId(), …, …` |
| H09628 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L125) | `b.getRoomTypeId(), …, …` |
| H09628 | [physicalRooms.countByProperty_PropertyId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L126) | `property.getPropertyId()` |
| H09628 | [createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L127) | `jwt, property.getPropertyId(), java.util.List.of()` |
| H09628 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L128) | `property` |
| H09628 | [createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L129) | `jwt, property.getPropertyId(), java.util.List.of(mixedRoom(a.getRoomTypeId(), …, …))` |
| H09628 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L129) | `a.getRoomTypeId(), …, …` |
| H09629 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L133) | `UserRole.ROOM_HOST` |
| H09629 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L133) | `owner` |
| H09629 | [registrations.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L134) | `…` |
| H09629 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L134) | — |
| H09629 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L135) | `Property.builder().owner(owner).registration(registration).name(…).status(…).build()` |
| H09629 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L136) | `…` |
| H09629 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L137) | `…` |
| H09629 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L139) | `path` |
| H09629 | [physicalRooms.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L140) | `…` |
| H09629 | [physicalRooms.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L141) | `…` |
| H09629 | [physicalRooms.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L142) | `…` |
| H09629 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L143) | `path` |
| H09629 | [publishRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L144) | `null, property.getPropertyId(), java.util.List.of(chosen.getRoomId())` |
| H09629 | [publishRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L145) | `token(account(UserRole.USER)), property.getPropertyId(), java.util.List.of(chosen.getRoomId())` |
| H09629 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L145) | `account(UserRole.USER)` |
| H09629 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L145) | `UserRole.USER` |
| H09629 | [publishRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L146) | `token(account(UserRole.ROOM_HOST)), property.getPropertyId(), java.util.List.of(chosen.getRoomId())` |
| H09629 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L146) | `account(UserRole.ROOM_HOST)` |
| H09629 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L146) | `UserRole.ROOM_HOST` |
| H09629 | [publishRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L147) | `jwt, property.getPropertyId(), java.util.List.of(chosen.getRoomId())` |
| H09629 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L149) | `path` |
| H09629 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L151) | `… + property.getPropertyId() + … + other.getRoomTypeId()` |
| H09629 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L152) | `…` |
| H09629 | [publishRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L155) | `jwt, property.getPropertyId(), java.util.List.of(chosen.getRoomId(), Integer.MAX_VALUE)` |
| H09629 | [publishRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L156) | `jwt, property.getPropertyId(), java.util.List.of(chosen.getRoomId(), chosen.getRoomId())` |
| H09629 | [publishRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L157) | `jwt, property.getPropertyId(), java.util.List.of()` |
| H09629 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L157) | `path` |
| H09629 | [physicalRooms.countByProperty_PropertyId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L158) | `property.getPropertyId()` |
| H09630 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L162) | `UserRole.ROOM_HOST` |
| H09630 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L163) | `owner` |
| H09630 | [registrations.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L164) | `…` |
| H09630 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L165) | — |
| H09630 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L166) | `Property.builder().owner(owner).registration(registration).name(…).status(…).build()` |
| H09630 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L168) | `…` |
| H09630 | [physicalRooms.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L172) | `…` |
| H09630 | [physicalRooms.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L174) | `…` |
| H09630 | [physicalRooms.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L176) | `…` |
| H09630 | [rentalContracts.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L187) | `contract` |
| H09630 | [updateRoomVisibility](../../src/test/java/org/hlrcs/HostDashboardTests.java#L192) | `token(account(UserRole.ROOM_HOST)), publishBody` |
| H09630 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L192) | `account(UserRole.ROOM_HOST)` |
| H09630 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L192) | `UserRole.ROOM_HOST` |
| H09630 | [updateRoomVisibility](../../src/test/java/org/hlrcs/HostDashboardTests.java#L193) | `jwt, Map.of(…, propertyId, …, List.of(vacant.getRoomId(), Integer.MAX_VALUE), …, true)` |
| H09630 | [updateRoomVisibility](../../src/test/java/org/hlrcs/HostDashboardTests.java#L195) | `jwt, Map.of(…, propertyId, …, List.of(vacant.getRoomId(), vacant.getRoomId()), …, true)` |
| H09630 | [updateRoomVisibility](../../src/test/java/org/hlrcs/HostDashboardTests.java#L197) | `jwt, Map.of(…, propertyId, …, selected)` |
| H09630 | [updateRoomVisibility](../../src/test/java/org/hlrcs/HostDashboardTests.java#L200) | `jwt, publishBody` |
| H09630 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L213) | `publicPath` |
| H09630 | [updateRoomVisibility](../../src/test/java/org/hlrcs/HostDashboardTests.java#L215) | `jwt, Map.of(…, propertyId, …, selected, …, false)` |
| H09630 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L225) | `publicPath` |
| H09631 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L229) | `UserRole.ROOM_HOST` |
| H09631 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L229) | `owner` |
| H09631 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L229) | `account(UserRole.STAFF)` |
| H09631 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L229) | `UserRole.STAFF` |
| H09631 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L230) | — |
| H09631 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L231) | `host, fields, true, false` |
| H09631 | [assignFixture](../../src/test/java/org/hlrcs/HostDashboardTests.java#L232) | `staff, id` |
| H09631 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L232) | `staff, … + id` |
| H09631 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L233) | `staff, id, …, …` |
| H09631 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L234) | `host, id` |
| H09631 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L235) | `host, fields, true, false` |
| H09631 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L237) | `…` |
| H09631 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L238) | `request, HttpResponse.BodyHandlers.ofString()` |
| H09632 | [applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L246) | — |
| H09632 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L246) | `owner` |
| H09632 | [onboardingSubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L247) | `jwt, hostApplicationFields(), true` |
| H09632 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L247) | — |
| H09632 | [registrations.findByUser_UserIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L250) | `owner.getUserId()` |
| H09633 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L254) | `account(UserRole.ROOM_HOST)` |
| H09633 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L254) | `UserRole.ROOM_HOST` |
| H09633 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L255) | `…` |
| H09633 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L260) | `request, HttpResponse.BodyHandlers.ofString()` |
| H09634 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L269) | `… + path` |
| H09634 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L270) | `request.GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09635 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L280) | — |
| H09635 | [identitySample](../../src/test/java/org/hlrcs/HostDashboardTests.java#L285) | — |
| H09635 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L288) | `…` |
| H09635 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L289) | `request.POST(HttpRequest.BodyPublishers.ofByteArray(out.toByteArray())).build(), HttpResponse.BodyHandlers.ofString()` |
| H09636 | [applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L293) | — |
| H09636 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L293) | `owner` |
| H09636 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L293) | `account(UserRole.STAFF)` |
| H09636 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L293) | `UserRole.STAFF` |
| H09636 | [onboardingSubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L294) | `jwt, hostApplicationFields(), true` |
| H09636 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L294) | — |
| H09636 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L297) | `owner.getUserId()` |
| H09636 | [hostApplications.findByUser_UserId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L298) | `owner.getUserId()` |
| H09636 | [hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L299) | `staff, …` |
| H09636 | [onboardingSubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L301) | `jwt, hostApplicationFields(), true` |
| H09636 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L301) | — |
| H09636 | [dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L302) | `jwt, …` |
| H09636 | [onboardingGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L303) | `token(applicant()), … + id + …` |
| H09636 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L303) | `applicant()` |
| H09636 | [applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L303) | — |
| H09636 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L304) | `id` |
| H09636 | [onboardingGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L304) | `token(applicant()), … + photo` |
| H09636 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L304) | `applicant()` |
| H09636 | [applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L304) | — |
| H09636 | [onboardingGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L305) | `jwt, … + photo` |
| H09636 | [assignFixture](../../src/test/java/org/hlrcs/HostDashboardTests.java#L306) | `staff, id` |
| H09636 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L306) | `staff, … + id` |
| H09636 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L313) | `jwt, … + id` |
| H09636 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L314) | `staff, id, …, …` |
| H09636 | [hostApplications.findByUser_UserId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L316) | `owner.getUserId()` |
| H09636 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L317) | `staff, … + id` |
| H09636 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L318) | `owner.getUserId()` |
| H09636 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L319) | `staff, id, …, …` |
| H09636 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L320) | — |
| H09636 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L321) | `users.findById(owner.getUserId()).orElseThrow()` |
| H09636 | [assignQuotaPlan](../../src/test/java/org/hlrcs/HostDashboardTests.java#L322) | `owner, …` |
| H09636 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L323) | `host, next, true, false` |
| H09636 | [assignQuotaPlan](../../src/test/java/org/hlrcs/HostDashboardTests.java#L324) | `owner, …` |
| H09636 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L325) | `host, next, true, false` |
| H09636 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L326) | `host, id` |
| H09636 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L327) | — |
| H09636 | [resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L328) | `host, id, edit.path(…).asString(), updated, retainedPhotos(id), …, …` |
| H09636 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L328) | `id` |
| H09636 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L331) | `staff, proposal, …, …` |
| H09637 | [applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L336) | — |
| H09637 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L336) | `owner` |
| H09637 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L336) | `account(UserRole.STAFF)` |
| H09637 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L336) | `UserRole.STAFF` |
| H09637 | [onboardingSubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L337) | `jwt, hostApplicationFields(), false` |
| H09637 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L337) | — |
| H09637 | [hostApplications.findByUser_UserId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L338) | `owner.getUserId()` |
| H09637 | [registrations.findByUser_UserIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L338) | `owner.getUserId()` |
| H09637 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L339) | — |
| H09637 | [onboardingSubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L339) | `jwt, invalid, true` |
| H09637 | [onboardingSubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L340) | `jwt, hostApplicationFields(), true` |
| H09637 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L340) | — |
| H09637 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L341) | `staff, id, …, …` |
| H09637 | [onboardingGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L343) | `jwt, … + id + …` |
| H09637 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L344) | — |
| H09637 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L345) | `id` |
| H09637 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L346) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09637 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L346) | `… + id + …` |
| H09637 | [registrations.findByUser_UserIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L347) | `owner.getUserId()` |
| H09637 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L348) | `staff, id, …, …` |
| H09637 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L349) | `owner.getUserId()` |
| H09637 | [onboardingGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L350) | `jwt, …` |
| H09637 | [onboardingGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L351) | `null, …` |
| H09638 | [users.findByEmail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L381) | `fixtureTokens.getUsernameFromJWT(token)` |
| H09638 | [fixtureTokens.getUsernameFromJWT](../../src/test/java/org/hlrcs/HostDashboardTests.java#L381) | `token` |
| H09638 | [fixtureAssignments.apply](../../src/test/java/org/hlrcs/HostDashboardTests.java#L384) | `…, …` |
| H09639 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L394) | `… + id + …` |
| H09639 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L396) | `request.GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09640 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L410) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09640 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L410) | `… + id + …` |
| H09641 | [assignFixture](../../src/test/java/org/hlrcs/HostDashboardTests.java#L420) | `staff, id` |
| H09641 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L421) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09641 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L421) | `… + id + …` |
| H09642 | [documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L430) | `id` |
| H09643 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L434) | `UserRole.ROOM_HOST` |
| H09643 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L434) | `owner` |
| H09643 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L434) | `account(UserRole.STAFF)` |
| H09643 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L434) | `UserRole.STAFF` |
| H09643 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L435) | `host, registrationDetails(), true, false` |
| H09643 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L435) | — |
| H09643 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L436) | `host, id` |
| H09643 | [scopedSupplement](../../src/test/java/org/hlrcs/HostDashboardTests.java#L437) | `staff, id, java.util.List.of(…, …)` |
| H09643 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L438) | `host, id` |
| H09643 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L441) | `token(account(UserRole.ROOM_HOST)), id` |
| H09643 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L441) | `account(UserRole.ROOM_HOST)` |
| H09643 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L441) | `UserRole.ROOM_HOST` |
| H09643 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L441) | `null, id` |
| H09643 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L442) | — |
| H09643 | [resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L443) | `host, id, version, fields, retainedPhotos(id), null, null` |
| H09643 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L443) | `id` |
| H09643 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L444) | — |
| H09643 | [resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L445) | `host, id, version, fields, retainedPhotos(id), null, null` |
| H09643 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L445) | `id` |
| H09643 | [resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L447) | `host, id, version, fields, java.util.List.of(Integer.MAX_VALUE), null, null` |
| H09643 | [resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L448) | `host, id, version, fields, retainedPhotos(id), …, …` |
| H09643 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L448) | `id` |
| H09643 | [documents.countByRegistration_RegistrationId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L450) | `id` |
| H09643 | [resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L451) | `host, id, version, fields, retainedPhotos(id), …, …` |
| H09643 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L451) | `id` |
| H09643 | [users.findByEmail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L454) | `fixtureTokens.getUsernameFromJWT(staff)` |
| H09643 | [fixtureTokens.getUsernameFromJWT](../../src/test/java/org/hlrcs/HostDashboardTests.java#L454) | `staff` |
| H09643 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L454) | `staff, … + id` |
| H09643 | [documents.countByRegistration_RegistrationId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L455) | `id` |
| H09643 | [documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L455) | `id` |
| H09643 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L456) | `host, id` |
| H09643 | [resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L456) | `host, id, version, fields, retainedPhotos(id), null, null` |
| H09643 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L456) | `id` |
| H09643 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L457) | `staff, … + id` |
| H09643 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L458) | `staff, id, …, …` |
| H09643 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L459) | `owner.getUserId()` |
| H09644 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L464) | `UserRole.ROOM_HOST` |
| H09644 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L464) | `owner` |
| H09644 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L464) | `account(UserRole.STAFF)` |
| H09644 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L464) | `UserRole.STAFF` |
| H09644 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L465) | — |
| H09644 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L466) | `host, fields, true, false` |
| H09644 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L467) | `staff, base, …, …` |
| H09644 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L468) | `owner.getUserId()` |
| H09644 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L469) | `…` |
| H09644 | [physicalRooms.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L470) | `…` |
| H09644 | [typeImages.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L471) | `…` |
| H09644 | [wishlists.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L472) | `Wishlist.builder().user(owner).roomType(type).build()` |
| H09644 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L473) | `base` |
| H09644 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L475) | `detail` |
| H09644 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L476) | `host, base` |
| H09644 | [resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L478) | `host, base, edit.path(…).asString(), fields, retainedPhotos(base), null, null` |
| H09644 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L478) | `base` |
| H09644 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L481) | `detail` |
| H09644 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L481) | `detail + …` |
| H09644 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L482) | `detail + … + image.getImageId()` |
| H09644 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L483) | `… + photo` |
| H09644 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L484) | `… + image.getImageId()` |
| H09644 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L485) | `…` |
| H09644 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L486) | `… + name` |
| H09644 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L487) | `HttpRequest.newBuilder(uri(…)).header(…, … + host).GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09644 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L487) | `…` |
| H09644 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L490) | `host, …` |
| H09644 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L492) | `staff, … + proposal` |
| H09644 | [scopedSupplement](../../src/test/java/org/hlrcs/HostDashboardTests.java#L493) | `staff, proposal, java.util.List.of(…)` |
| H09644 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L494) | `staff, … + proposal` |
| H09644 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L498) | `host, base` |
| H09644 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L499) | `host, proposal` |
| H09644 | [resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L500) | `host, proposal, edit.path(…).asString(), fields, retainedPhotos(proposal), null, null` |
| H09644 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L500) | `proposal` |
| H09644 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L501) | `staff, proposal, …, …` |
| H09644 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L502) | `detail` |
| H09644 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L503) | `host, proposal` |
| H09644 | [resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L504) | `host, proposal, edit.path(…).asString(), fields, retainedPhotos(proposal), null, null` |
| H09644 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L504) | `proposal` |
| H09644 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L505) | `staff, proposal, …, …` |
| H09644 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L507) | `detail` |
| H09644 | [publicRead](../../src/test/java/org/hlrcs/HostDashboardTests.java#L507) | `…` |
| H09644 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L508) | `staff, proposal, …, …` |
| H09644 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L510) | `owner.getUserId()` |
| H09645 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L519) | `HttpRequest.newBuilder(uri(path)).GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09645 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L519) | `path` |
| H09646 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L523) | `UserRole.ROOM_HOST` |
| H09646 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L523) | `owner` |
| H09646 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L523) | `account(UserRole.STAFF)` |
| H09646 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L523) | `UserRole.STAFF` |
| H09646 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L524) | — |
| H09646 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L524) | `host, fields, true, false` |
| H09646 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L525) | `staff, base, …, …` |
| H09646 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L526) | `host, base` |
| H09646 | [resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L527) | `host, base, edit.path(…).asString(), fields, retainedPhotos(base), …, …` |
| H09646 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L527) | `base` |
| H09646 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L528) | `owner.getUserId()` |
| H09646 | [resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L529) | `host, base, edit.path(…).asString(), fields, retainedPhotos(base), …, …` |
| H09646 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L529) | `base` |
| H09646 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L531) | `owner.getUserId()` |
| H09647 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L541) | `UserRole.ROOM_HOST` |
| H09647 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L541) | `owner` |
| H09647 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L541) | `account(UserRole.STAFF)` |
| H09647 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L541) | `UserRole.STAFF` |
| H09647 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L542) | `host, registrationDetails(), true, false` |
| H09647 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L542) | — |
| H09647 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L543) | `staff, base, …, …` |
| H09647 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L544) | `owner.getUserId()` |
| H09647 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L545) | `RoomType.builder().property(property).roomType(…).price(new BigDecimal(…)).build()` |
| H09647 | [physicalRooms.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L546) | `…` |
| H09647 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L547) | `host, base` |
| H09647 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L548) | — |
| H09647 | [resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L549) | `host, base, version, fields, retainedPhotos(base), null, null` |
| H09647 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L549) | `base` |
| H09647 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L554) | `staff, … + revision` |
| H09647 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L556) | `host, …` |
| H09647 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L557) | `host, …` |
| H09647 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L558) | `host, base` |
| H09647 | [scopedSupplement](../../src/test/java/org/hlrcs/HostDashboardTests.java#L559) | `staff, revision, java.util.List.of(…)` |
| H09647 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L560) | `host, revision` |
| H09647 | [resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L561) | `host, revision, edit.path(…).asString(), fields, retainedPhotos(revision), null, null` |
| H09647 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L561) | `revision` |
| H09647 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L562) | `staff, revision, …, …` |
| H09647 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L564) | `host, revision` |
| H09647 | [resubmit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L565) | `host, revision, edit.path(…).asString(), fields, retainedPhotos(revision), null, null` |
| H09647 | [retainedPhotos](../../src/test/java/org/hlrcs/HostDashboardTests.java#L565) | `revision` |
| H09647 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L566) | `staff, revision, …, …` |
| H09647 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L568) | `owner.getUserId()` |
| H09647 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L569) | `host, …` |
| H09647 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L569) | `host, base` |
| H09647 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L570) | `HttpRequest.newBuilder(uri(…)).GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09647 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L570) | `…` |
| H09648 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L575) | `UserRole.ROOM_HOST` |
| H09648 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L576) | — |
| H09648 | [registrations.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L579) | `…` |
| H09648 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L581) | `…` |
| H09648 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L583) | `…` |
| H09648 | [physicalRooms.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L584) | `…` |
| H09648 | [physicalRooms.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L585) | `…` |
| H09648 | [documents.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L586) | `…` |
| H09648 | [documents.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L587) | `…` |
| H09648 | [registrations.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L588) | `…` |
| H09648 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L588) | — |
| H09648 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L589) | `Property.builder().owner(owner).registration(pending).name(…).status(…).build()` |
| H09648 | [documents.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L590) | `…` |
| H09648 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L591) | `HttpRequest.newBuilder(uri(…)).GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09648 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L591) | `…` |
| H09648 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L605) | `HttpRequest.newBuilder(uri(… + photo.getDocumentId())).GET().build(), HttpResponse.BodyHandlers.ofByteArray()` |
| H09648 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L605) | `… + photo.getDocumentId()` |
| H09648 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L607) | `HttpRequest.newBuilder(uri(… + id)).GET().build(), HttpResponse.BodyHandlers.ofByteArray()` |
| H09648 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L607) | `… + id` |
| H09648 | [properties.saveAndFlush](../../src/test/java/org/hlrcs/HostDashboardTests.java#L608) | `property` |
| H09648 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L609) | `HttpRequest.newBuilder(uri(… + photo.getDocumentId())).GET().build(), HttpResponse.BodyHandlers.ofByteArray()` |
| H09648 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L609) | `… + photo.getDocumentId()` |
| H09649 | [users.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L620) | `…` |
| H09650 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L631) | `…` |
| H09650 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L633) | `request, HttpResponse.BodyHandlers.ofString()` |
| H09652 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L651) | `… + path` |
| H09652 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L653) | `request.GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09653 | [assignFixture](../../src/test/java/org/hlrcs/HostDashboardTests.java#L663) | `token, id` |
| H09653 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L664) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09653 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L664) | `… + id + …` |
| H09654 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L670) | `account(UserRole.ROOM_HOST)` |
| H09654 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L670) | `UserRole.ROOM_HOST` |
| H09654 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L671) | `hostToken, registrationDetails(), true, false` |
| H09654 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L671) | — |
| H09654 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L672) | `account(UserRole.STAFF)` |
| H09654 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L672) | `UserRole.STAFF` |
| H09654 | [assignFixture](../../src/test/java/org/hlrcs/HostDashboardTests.java#L673) | `staffToken, id` |
| H09654 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L674) | `staffToken, …` |
| H09654 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L681) | `staffToken, …` |
| H09654 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L682) | `staffToken, … + id` |
| H09654 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L696) | `staffToken, filePath` |
| H09654 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L700) | `staffToken, … + fileId` |
| H09654 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L701) | `hostToken, filePath` |
| H09654 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L702) | `null, …` |
| H09654 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L703) | `token(account(UserRole.USER)), …` |
| H09654 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L703) | `account(UserRole.USER)` |
| H09654 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L703) | `UserRole.USER` |
| H09654 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L704) | `token(account(UserRole.ADMIN)), …` |
| H09654 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L704) | `account(UserRole.ADMIN)` |
| H09654 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L704) | `UserRole.ADMIN` |
| H09654 | [staffGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L705) | `staffToken, …` |
| H09655 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L713) | `UserRole.ROOM_HOST` |
| H09655 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L714) | `owner` |
| H09655 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L715) | `hostToken, registrationDetails(), true, false` |
| H09655 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L715) | — |
| H09655 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L716) | `account(UserRole.STAFF)` |
| H09655 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L716) | `UserRole.STAFF` |
| H09655 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L718) | `staffToken, id, …, …` |
| H09655 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L727) | `owner.getUserId()` |
| H09655 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L728) | `hostToken, …` |
| H09655 | [moderationLogs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L729) | `…, id` |
| H09655 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L730) | `staffToken, id, …, …` |
| H09656 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L734) | `UserRole.ROOM_HOST` |
| H09656 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L735) | `owner` |
| H09656 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L736) | `hostToken, registrationDetails(), true, false` |
| H09656 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L736) | — |
| H09656 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L737) | `account(UserRole.STAFF)` |
| H09656 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L737) | `UserRole.STAFF` |
| H09656 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L738) | `hostToken, id, …, …` |
| H09656 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L739) | `staffToken, id, …, …` |
| H09656 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L740) | `staffToken, id, …, …` |
| H09656 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L742) | `staffToken, id, …, …` |
| H09656 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L745) | `owner.getUserId()` |
| H09656 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L746) | `hostToken, …` |
| H09657 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L750) | `UserRole.ROOM_HOST` |
| H09657 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L751) | `owner` |
| H09657 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L752) | `hostToken, registrationDetails(), true, false` |
| H09657 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L752) | — |
| H09657 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L753) | `account(UserRole.STAFF)` |
| H09657 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L753) | `UserRole.STAFF` |
| H09657 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L755) | `hostToken, id, …, note` |
| H09657 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L757) | `staffToken, id, …, invalid` |
| H09657 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L760) | `staffToken, id, …, … + note + …` |
| H09657 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L767) | `owner.getUserId()` |
| H09657 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L768) | `hostToken, …` |
| H09657 | [currentRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L773) | `hostToken` |
| H09657 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L774) | `token(account(UserRole.ROOM_HOST)), …` |
| H09657 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L774) | `account(UserRole.ROOM_HOST)` |
| H09657 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L774) | `UserRole.ROOM_HOST` |
| H09657 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L775) | `staffToken, id, …, note` |
| H09657 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L776) | `hostToken, registrationDetails(), true, false` |
| H09657 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L776) | — |
| H09657 | [moderationLogs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L777) | `…, id` |
| H09657 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L778) | `staffToken, id, …, …` |
| H09657 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L779) | `staffToken, id, …, note` |
| H09658 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L788) | `… + query` |
| H09658 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L790) | `request.GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09659 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L794) | `account(UserRole.ROOM_HOST)` |
| H09659 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L794) | `UserRole.ROOM_HOST` |
| H09659 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L795) | `hostToken, …` |
| H09659 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L798) | `hostToken, …` |
| H09659 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L799) | `hostToken, …` |
| H09659 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L800) | `null, …` |
| H09659 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L801) | `token(account(UserRole.USER)), …` |
| H09659 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L801) | `account(UserRole.USER)` |
| H09659 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L801) | `UserRole.USER` |
| H09660 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L805) | `UserRole.ROOM_HOST` |
| H09660 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L806) | `host` |
| H09660 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L807) | `hostToken, registrationDetails(), true, false` |
| H09660 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L807) | — |
| H09660 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L808) | `hostToken, …` |
| H09660 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L822) | `HttpRequest.newBuilder(uri(photoPath)).header(…, … + hostToken).GET().build(), HttpResponse.BodyHandlers.ofByteArray()` |
| H09660 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L822) | `photoPath` |
| H09660 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L826) | `account(UserRole.ROOM_HOST)` |
| H09660 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L826) | `UserRole.ROOM_HOST` |
| H09660 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L827) | `HttpRequest.newBuilder(uri(photoPath)).header(…, … + otherToken).GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09660 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L827) | `photoPath` |
| H09660 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L830) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09660 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L830) | `… + privateDocumentId` |
| H09660 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L832) | `otherToken, … + host.getUserId()` |
| H09661 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L836) | `UserRole.ROOM_HOST` |
| H09661 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L837) | `host` |
| H09661 | [registrations.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L838) | `…` |
| H09661 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L839) | — |
| H09661 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L840) | `Property.builder().owner(host).registration(registration).name(…).status(…).build()` |
| H09661 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L841) | `RoomType.builder().property(property).roomType(…).price(new BigDecimal(…)).build()` |
| H09661 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L842) | `hostToken, … + property.getPropertyId()` |
| H09661 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L846) | `token(account(UserRole.ROOM_HOST)), … + property.getPropertyId()` |
| H09661 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L846) | `account(UserRole.ROOM_HOST)` |
| H09661 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L846) | `UserRole.ROOM_HOST` |
| H09661 | [registrations.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L848) | `registration` |
| H09661 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L849) | `hostToken, …` |
| H09661 | [registrations.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L853) | `registration` |
| H09661 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L855) | `property` |
| H09661 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L856) | `hostToken, …` |
| H09663 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L880) | `token, details, includeDocuments, invalidPhoto, true` |
| H09664 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L903) | `…` |
| H09664 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L905) | `request.POST(HttpRequest.BodyPublishers.ofByteArray(body.toByteArray())).build(), HttpResponse.BodyHandlers.ofString()` |
| H09665 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L914) | `…` |
| H09665 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L916) | `request.GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09666 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L921) | `UserRole.ROOM_HOST` |
| H09666 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L922) | `host` |
| H09666 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L923) | — |
| H09666 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L926) | `hostToken, details, true, false, false` |
| H09666 | [registrations.findByUser_UserIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L928) | `host.getUserId()` |
| H09666 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L929) | `hostToken, details, true, false` |
| H09666 | [documents.existsByRegistration_RegistrationIdAndDocumentTypeAndFileContentIsNotNull](../../src/test/java/org/hlrcs/HostDashboardTests.java#L932) | `id, …` |
| H09667 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L939) | `UserRole.ROOM_HOST` |
| H09667 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L940) | `host` |
| H09667 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L941) | `token, registrationDetails(), true, false` |
| H09667 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L941) | — |
| H09667 | [documents.countByRegistration_RegistrationId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L946) | `id` |
| H09667 | [currentRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L949) | `token` |
| H09667 | [dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L950) | `token, …` |
| H09667 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L951) | `host.getUserId()` |
| H09667 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L952) | `token, registrationDetails(), true, false` |
| H09667 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L952) | — |
| H09667 | [currentRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L953) | `token(account(UserRole.ROOM_HOST))` |
| H09667 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L953) | `account(UserRole.ROOM_HOST)` |
| H09667 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L953) | `UserRole.ROOM_HOST` |
| H09668 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L958) | `UserRole.ROOM_HOST` |
| H09668 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L958) | — |
| H09668 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L962) | `token(host), details, true, false` |
| H09668 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L962) | `host` |
| H09668 | [registrations.findByUser_UserIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L964) | `host.getUserId()` |
| H09669 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L971) | `UserRole.ROOM_HOST` |
| H09669 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L971) | `host` |
| H09669 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L971) | — |
| H09669 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L974) | `token, details, true, false` |
| H09669 | [registrations.findByUser_UserIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L976) | `host.getUserId()` |
| H09670 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L980) | `UserRole.ROOM_HOST` |
| H09670 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L981) | `host` |
| H09670 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L982) | — |
| H09670 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L984) | `token, details, true, false` |
| H09670 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L987) | `token, details, true, false` |
| H09670 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L989) | `token, details, false, false` |
| H09670 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L990) | `token, details, true, true` |
| H09670 | [registrations.countByUser_UserIdAndStatus](../../src/test/java/org/hlrcs/HostDashboardTests.java#L991) | `host.getUserId(), RegistrationStatus.PENDING` |
| H09671 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L995) | `null, registrationDetails(), true, false` |
| H09671 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L995) | — |
| H09671 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L996) | `token(account(UserRole.USER)), registrationDetails(), true, false` |
| H09671 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L996) | `account(UserRole.USER)` |
| H09671 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L996) | `UserRole.USER` |
| H09671 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L996) | — |
| H09671 | [currentRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L997) | `token(account(UserRole.STAFF))` |
| H09671 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L997) | `account(UserRole.STAFF)` |
| H09671 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L997) | `UserRole.STAFF` |
| H09671 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L998) | `UserRole.ROOM_HOST` |
| H09671 | [assignQuotaPlan](../../src/test/java/org/hlrcs/HostDashboardTests.java#L999) | `host, …` |
| H09671 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1000) | `host` |
| H09671 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1001) | `jwt, registrationDetails(), true, false` |
| H09671 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1001) | — |
| H09671 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1003) | `jwt, …` |
| H09671 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1008) | `jwt, …` |
| H09671 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1011) | — |
| H09671 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1013) | `jwt, second, true, false` |
| H09671 | [registrations.countByUser_UserIdAndStatus](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1014) | `host.getUserId(), RegistrationStatus.PENDING` |
| H09671 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1017) | `token(account(UserRole.STAFF)), registrationId, …, …` |
| H09671 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1017) | `account(UserRole.STAFF)` |
| H09671 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1017) | `UserRole.STAFF` |
| H09671 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1018) | `jwt, …` |
| H09671 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1019) | `jwt, second, true, false` |
| H09672 | [hostSubscriptions.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1034) | `subscription` |
| H09673 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1042) | `UserRole.ROOM_HOST` |
| H09673 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1043) | `host` |
| H09673 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1045) | `token, registrationDetails(), true, false` |
| H09673 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1045) | — |
| H09673 | [registrations.countByUser_UserIdAndStatus](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1053) | `host.getUserId(), RegistrationStatus.PENDING` |
| H09674 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1062) | `… + query` |
| H09674 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1064) | `request.GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09675 | [dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1068) | `token(account(UserRole.ROOM_HOST)), …` |
| H09675 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1068) | `account(UserRole.ROOM_HOST)` |
| H09675 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1068) | `UserRole.ROOM_HOST` |
| H09676 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1078) | `UserRole.ROOM_HOST` |
| H09676 | [registrations.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1079) | `…` |
| H09676 | [dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1080) | `token(host), …` |
| H09676 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1080) | `host` |
| H09677 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1088) | `UserRole.ROOM_HOST` |
| H09677 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1089) | `UserRole.ROOM_HOST` |
| H09677 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1090) | `UserRole.USER` |
| H09677 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1091) | `Property.builder().owner(hostA).name(…).address(…).status(…).build()` |
| H09677 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1092) | `RoomType.builder().property(property).roomType(…).price(new BigDecimal(…)).build()` |
| H09677 | [bookings.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1093) | `…` |
| H09677 | [dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1094) | `token(hostA), …` |
| H09677 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1094) | `hostA` |
| H09677 | [dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1102) | `token(hostB), … + hostA.getUserId()` |
| H09677 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1102) | `hostB` |
| H09678 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1118) | `HttpRequest.newBuilder(uri(… + path)).header(…, … + token).GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09678 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1118) | `… + path` |
| H09679 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1127) | `…` |
| H09679 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1129) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09681 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1144) | `UserRole.ROOM_HOST` |
| H09681 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1145) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09681 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1146) | `owner` |
| H09681 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1148) | `property.getPropertyId()` |
| H09681 | [createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1152) | `jwt, details` |
| H09681 | [typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1156) | `jwt, id, details, java.util.List.of()` |
| H09681 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1157) | `jwt, … + id` |
| H09682 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1164) | `UserRole.ROOM_HOST` |
| H09682 | [assignQuotaPlan](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1165) | `host, …` |
| H09682 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1166) | `host` |
| H09682 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1167) | `hostToken, …` |
| H09682 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1168) | `hostToken, registrationDetails(), true, false` |
| H09682 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1168) | — |
| H09682 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1169) | — |
| H09682 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1170) | `hostToken, second, true, false` |
| H09682 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1172) | `hostToken, …` |
| H09682 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1173) | `account(UserRole.STAFF)` |
| H09682 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1173) | `UserRole.STAFF` |
| H09682 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1174) | `staffToken, id, …, …` |
| H09682 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1175) | `staffToken, secondId, …, …` |
| H09682 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1176) | `staffToken, secondId, …, …` |
| H09682 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1177) | `hostToken, …` |
| H09682 | [currentRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1180) | `hostToken` |
| H09682 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1181) | `hostToken, registrationDetails(), true, false` |
| H09682 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1181) | — |
| H09682 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1182) | `host.getUserId()` |
| H09682 | [batchType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1184) | `hostToken, typeDetails(property.getPropertyId()), java.util.List.of(Map.of(…, …, …, …)), java.util.List.of()` |
| H09682 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1184) | `property.getPropertyId()` |
| H09682 | [roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1188) | `hostToken, … + owned.get(0).getPropertyId()` |
| H09682 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1189) | `hostToken, … + owned.get(0).getPropertyId()` |
| H09682 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1190) | — |
| H09682 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1191) | `hostToken, third, true, false` |
| H09682 | [staffReview](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1193) | `staffToken, thirdId, …, …` |
| H09682 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1194) | — |
| H09682 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1194) | `hostToken, fourth, true, false` |
| H09682 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1195) | `hostToken, …` |
| H09682 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1197) | `token(account(UserRole.ROOM_HOST)), …` |
| H09682 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1197) | `account(UserRole.ROOM_HOST)` |
| H09682 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1197) | `UserRole.ROOM_HOST` |
| H09682 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1198) | `hostToken, …` |
| H09683 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1202) | `UserRole.ROOM_HOST` |
| H09683 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1203) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09683 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1204) | `owner` |
| H09683 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1205) | `property.getPropertyId()` |
| H09683 | [createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1207) | `ownerToken, details` |
| H09683 | [roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1219) | `ownerToken, …` |
| H09683 | [createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1220) | `null, details` |
| H09683 | [createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1221) | `token(account(UserRole.USER)), details` |
| H09683 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1221) | `account(UserRole.USER)` |
| H09683 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1221) | `UserRole.USER` |
| H09683 | [createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1222) | `token(account(UserRole.ROOM_HOST)), details` |
| H09683 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1222) | `account(UserRole.ROOM_HOST)` |
| H09683 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1222) | `UserRole.ROOM_HOST` |
| H09683 | [createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1223) | `ownerToken, details` |
| H09683 | [roomTypes.findByProperty_Owner_UserId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1224) | `owner.getUserId()` |
| H09684 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1229) | `UserRole.ROOM_HOST` |
| H09684 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1230) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09684 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1231) | `owner` |
| H09684 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1232) | `property.getPropertyId()` |
| H09684 | [batchType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1235) | `auth, details, java.util.List.of(Map.of(…, …, …, …)), java.util.List.of()` |
| H09684 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1238) | `auth, … + id` |
| H09684 | [typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1242) | `auth, id, details, java.util.List.of()` |
| H09684 | [typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1246) | `auth, id, details, java.util.List.of()` |
| H09685 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1250) | `UserRole.ROOM_HOST` |
| H09685 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1251) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09685 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1252) | `owner` |
| H09685 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1257) | `property.getPropertyId()` |
| H09685 | [createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1258) | `ownerToken, data` |
| H09685 | [roomTypes.findByProperty_Owner_UserId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1260) | `owner.getUserId()` |
| H09685 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1261) | `property` |
| H09685 | [createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1262) | `ownerToken, typeDetails(property.getPropertyId())` |
| H09685 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1262) | `property.getPropertyId()` |
| H09685 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1263) | `UserRole.ROOM_HOST` |
| H09685 | [createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1264) | `token(fresh), typeDetails(property.getPropertyId())` |
| H09685 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1264) | `fresh` |
| H09685 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1264) | `property.getPropertyId()` |
| H09686 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1272) | `UserRole.ROOM_HOST` |
| H09686 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1273) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09686 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1274) | `owner` |
| H09686 | [createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1275) | `ownerToken, typeDetails(property.getPropertyId())` |
| H09686 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1275) | `property.getPropertyId()` |
| H09686 | [roomTypes.findByProperty_Owner_UserId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1280) | `owner.getUserId()` |
| H09688 | [hostMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1299) | `token, … + (id == null ? … : … + id), id == null ? … : …, …, value, files` |
| H09689 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1318) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09689 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1318) | `path` |
| H09690 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1323) | `UserRole.ROOM_HOST` |
| H09690 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1324) | `owner` |
| H09690 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1325) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09690 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1326) | `RoomType.builder().property(property).roomType(…).price(new BigDecimal(…)).build()` |
| H09690 | [physicalRooms.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1327) | `…` |
| H09690 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1328) | `property.getPropertyId()` |
| H09690 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1330) | `property.getPropertyId()` |
| H09690 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1336) | `-1, …, …` |
| H09690 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1336) | `-2, …, …` |
| H09690 | [hostMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1339) | `jwt, path, …, …, payload, java.util.List.of(testImage())` |
| H09690 | [testImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1339) | — |
| H09690 | [roomTypes.findByProperty_PropertyId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1341) | `property.getPropertyId()` |
| H09690 | [physicalRooms.countByProperty_PropertyId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1342) | `property.getPropertyId()` |
| H09690 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1345) | `-1, …, …` |
| H09690 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1345) | `-2, …, …` |
| H09690 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1346) | `existing.getRoomTypeId(), …, …` |
| H09690 | [hostMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1347) | `jwt, path, …, …, payload, java.util.List.of(testImage())` |
| H09690 | [testImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1347) | — |
| H09690 | [typeImages.findByRoomType_RoomTypeIdOrderByImageIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1357) | `idA` |
| H09690 | [typeImages.findByRoomType_RoomTypeIdOrderByImageIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1358) | `idB` |
| H09690 | [hostMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1359) | `jwt, path, …, …, payload, java.util.List.of(testImage())` |
| H09690 | [testImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1359) | — |
| H09690 | [physicalRooms.countByProperty_PropertyId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1360) | `property.getPropertyId()` |
| H09691 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1369) | `HttpRequest.newBuilder(uri(… + id)).header(…, … + token).DELETE().build(), HttpResponse.BodyHandlers.ofString()` |
| H09691 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1369) | `… + id` |
| H09692 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1385) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09692 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1385) | `…` |
| H09693 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1389) | `UserRole.ROOM_HOST` |
| H09693 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1389) | `owner` |
| H09693 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1390) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09693 | [batchType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1392) | `auth, typeDetails(property.getPropertyId()), drafts, java.util.List.of(testImage())` |
| H09693 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1392) | `property.getPropertyId()` |
| H09693 | [testImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1392) | — |
| H09693 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1397) | `property.getPropertyId()` |
| H09693 | [batchType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1399) | `auth, conflict, java.util.List.of(Map.of(…, …, …, …)), java.util.List.of(testImage())` |
| H09693 | [testImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1399) | — |
| H09693 | [roomTypes.findByProperty_Owner_UserId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1400) | `owner.getUserId()` |
| H09693 | [physicalRooms.findByProperty_Owner_UserIdOrderByRoomNumberAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1401) | `owner.getUserId()` |
| H09693 | [batchType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1402) | `token(account(UserRole.ROOM_HOST)), conflict, drafts, java.util.List.of()` |
| H09693 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1402) | `account(UserRole.ROOM_HOST)` |
| H09693 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1402) | `UserRole.ROOM_HOST` |
| H09693 | [batchType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1403) | `token(account(UserRole.USER)), conflict, drafts, java.util.List.of()` |
| H09693 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1403) | `account(UserRole.USER)` |
| H09693 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1403) | `UserRole.USER` |
| H09694 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1407) | `UserRole.ROOM_HOST` |
| H09694 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1407) | `owner` |
| H09694 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1407) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09694 | [batchType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1409) | `auth, typeDetails(property.getPropertyId()), java.util.List.of(), java.util.List.of()` |
| H09694 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1409) | `property.getPropertyId()` |
| H09694 | [batchType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1410) | `auth, typeDetails(property.getPropertyId()), java.util.List.of(draft, Map.of(…, …, …, …)), java.util.List.of()` |
| H09694 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1410) | `property.getPropertyId()` |
| H09694 | [batchType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1411) | `auth, typeDetails(property.getPropertyId()), java.util.List.of(Map.of(…, …, …, …), Map.of(…, …, …, …)), java.util.List.of()` |
| H09694 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1411) | `property.getPropertyId()` |
| H09694 | [batchType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1412) | `auth, typeDetails(property.getPropertyId()), java.util.Collections.nCopies(201, draft), java.util.List.of()` |
| H09694 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1412) | `property.getPropertyId()` |
| H09694 | [batchType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1413) | `auth, typeDetails(property.getPropertyId()), java.util.List.of(draft), java.util.List.of(new TestImage(…, …, ….getBytes()))` |
| H09694 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1413) | `property.getPropertyId()` |
| H09694 | [roomTypes.findByProperty_Owner_UserId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1414) | `owner.getUserId()` |
| H09694 | [physicalRooms.findByProperty_Owner_UserIdOrderByRoomNumberAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1414) | `owner.getUserId()` |
| H09695 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1418) | `UserRole.ROOM_HOST` |
| H09695 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1418) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09695 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1418) | `owner` |
| H09695 | [typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1419) | `auth, null, typeDetails(property.getPropertyId()), java.util.List.of(testImage(), testImage())` |
| H09695 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1419) | `property.getPropertyId()` |
| H09695 | [testImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1419) | — |
| H09695 | [testImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1419) | — |
| H09695 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1423) | `auth, … + id + … + imageId` |
| H09695 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1426) | `token(account(UserRole.ROOM_HOST)), … + id + … + imageId` |
| H09695 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1426) | `account(UserRole.ROOM_HOST)` |
| H09695 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1426) | `UserRole.ROOM_HOST` |
| H09695 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1427) | `token(account(UserRole.STAFF)), … + id` |
| H09695 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1427) | `account(UserRole.STAFF)` |
| H09695 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1427) | `UserRole.STAFF` |
| H09695 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1428) | `property.getPropertyId()` |
| H09695 | [typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1429) | `auth, null, secondData, java.util.List.of(testImage())` |
| H09695 | [testImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1429) | — |
| H09695 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1430) | `auth, … + otherId + … + imageId` |
| H09695 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1431) | `property.getPropertyId()` |
| H09695 | [typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1432) | `auth, id, edited, java.util.List.of(testImage())` |
| H09695 | [testImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1432) | — |
| H09695 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1434) | `auth, … + id` |
| H09695 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1435) | `auth, … + id + … + removedId` |
| H09695 | [typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1437) | `auth, id, duplicate, java.util.List.of()` |
| H09695 | [typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1439) | `auth, otherId, edited, java.util.List.of()` |
| H09695 | [typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1440) | `token(account(UserRole.ROOM_HOST)), id, edited, java.util.List.of()` |
| H09695 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1440) | `account(UserRole.ROOM_HOST)` |
| H09695 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1440) | `UserRole.ROOM_HOST` |
| H09695 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1441) | `UserRole.USER` |
| H09695 | [wishlists.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1441) | `Wishlist.builder().user(viewer).roomType(roomTypes.findById(id).orElseThrow()).build()` |
| H09695 | [deleteType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1442) | `token(account(UserRole.ROOM_HOST)), id` |
| H09695 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1442) | `account(UserRole.ROOM_HOST)` |
| H09695 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1442) | `UserRole.ROOM_HOST` |
| H09695 | [deleteType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1443) | `auth, id` |
| H09695 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1444) | `auth, … + id` |
| H09695 | [typeImages.findByRoomType_RoomTypeIdOrderByImageIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1445) | `otherId` |
| H09696 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1449) | `UserRole.ROOM_HOST` |
| H09696 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1449) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09696 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1449) | `owner` |
| H09696 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1450) | `property.getPropertyId()` |
| H09696 | [typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1451) | `auth, null, details, java.util.Collections.nCopies(11, testImage())` |
| H09696 | [testImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1451) | — |
| H09696 | [typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1452) | `auth, null, details, java.util.List.of(new TestImage(…, …, ….getBytes()))` |
| H09696 | [typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1453) | `auth, null, details, java.util.List.of(new TestImage(…, …, new byte[5 * 1024 * 1024 + 1]))` |
| H09696 | [roomTypes.findByProperty_Owner_UserId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1454) | `owner.getUserId()` |
| H09696 | [typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1455) | `auth, null, details, java.util.List.of(testImage())` |
| H09696 | [testImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1455) | — |
| H09696 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1456) | `UserRole.USER` |
| H09696 | [bookings.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1457) | `…` |
| H09696 | [deleteType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1458) | `auth, id` |
| H09696 | [typeImages.findByRoomType_RoomTypeIdOrderByImageIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1458) | `id` |
| H09696 | [typeMultipart](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1459) | `auth, id, details, java.util.List.of(new TestImage(…, …, ….getBytes()))` |
| H09698 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1474) | `UserRole.ROOM_HOST` |
| H09698 | [assignQuotaPlan](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1475) | `owner, …` |
| H09698 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1476) | `owner` |
| H09698 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1477) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09698 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1478) | `RoomType.builder().property(property).roomType(…).price(new BigDecimal(…)).build()` |
| H09698 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1481) | `typeId, … + number, …` |
| H09698 | [createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1482) | `jwt, property.getPropertyId(), initial` |
| H09698 | [createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1483) | `jwt, property.getPropertyId(), java.util.List.of(mixedRoom(typeId, …, …), mixedRoom(typeId, …, …))` |
| H09698 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1484) | `typeId, …, …` |
| H09698 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1484) | `typeId, …, …` |
| H09698 | [physicalRooms.countByProperty_Owner_UserId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1485) | `owner.getUserId()` |
| H09698 | [createQuotaRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1487) | `jwt, typeId, …` |
| H09698 | [createQuotaRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1488) | `jwt, typeId, …` |
| H09698 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1491) | `jwt, …` |
| H09698 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1497) | `jwt, …, id, roomDetails(typeId, room.path(…).asString())` |
| H09698 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1497) | `typeId, room.path(…).asString()` |
| H09698 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1498) | `jwt, …, id, null` |
| H09698 | [createQuotaRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1499) | `jwt, typeId, …` |
| H09698 | [physicalRooms.countByProperty_Owner_UserId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1500) | `owner.getUserId()` |
| H09699 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1512) | `jwt, …, null, roomDetails(typeId, number)` |
| H09699 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1512) | `typeId, number` |
| H09700 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1525) | `… + (id == null ? … : … + id)` |
| H09700 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1527) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09701 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1536) | `…` |
| H09701 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1538) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09702 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1542) | `UserRole.ROOM_HOST` |
| H09702 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1542) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09702 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1542) | `owner` |
| H09702 | [createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1543) | `auth, typeDetails(property.getPropertyId())` |
| H09702 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1543) | `property.getPropertyId()` |
| H09702 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1544) | `auth, …, null, roomDetails(typeId, …)` |
| H09702 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1544) | `typeId, …` |
| H09702 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1545) | `auth, …, null, roomDetails(typeId, …)` |
| H09702 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1545) | `typeId, …` |
| H09702 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1546) | `type` |
| H09702 | [bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1560) | `auth, payload` |
| H09702 | [physicalRooms.countByProperty_PropertyIdAndStatus](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1568) | `property.getPropertyId(), …` |
| H09702 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1569) | `auth, … + property.getPropertyId()` |
| H09702 | [bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1572) | `auth, payload` |
| H09702 | [physicalRooms.countByProperty_PropertyIdAndStatus](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1573) | `property.getPropertyId(), …` |
| H09703 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1578) | `UserRole.ROOM_HOST` |
| H09703 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1578) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09703 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1578) | `owner` |
| H09703 | [createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1579) | `auth, typeDetails(property.getPropertyId())` |
| H09703 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1579) | `property.getPropertyId()` |
| H09703 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1580) | `auth, …, null, roomDetails(typeId, …)` |
| H09703 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1580) | `typeId, …` |
| H09703 | [bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1582) | `null, payload` |
| H09703 | [bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1582) | `token(account(UserRole.STAFF)), payload` |
| H09703 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1582) | `account(UserRole.STAFF)` |
| H09703 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1582) | `UserRole.STAFF` |
| H09703 | [bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1583) | `token(account(UserRole.ROOM_HOST)), payload` |
| H09703 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1583) | `account(UserRole.ROOM_HOST)` |
| H09703 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1583) | `UserRole.ROOM_HOST` |
| H09703 | [bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1584) | `auth, payload` |
| H09703 | [bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1585) | `auth, payload` |
| H09703 | [bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1586) | `auth, payload` |
| H09703 | [bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1587) | `auth, payload` |
| H09703 | [bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1588) | `auth, payload` |
| H09703 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1589) | `property` |
| H09703 | [bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1589) | `auth, payload` |
| H09703 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1591) | `property` |
| H09703 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1592) | `typeId, …` |
| H09703 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1592) | `auth, …, id, invalidSingle` |
| H09704 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1597) | `UserRole.ROOM_HOST` |
| H09704 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1597) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09704 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1597) | `owner` |
| H09704 | [createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1598) | `auth, typeDetails(property.getPropertyId())` |
| H09704 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1598) | `property.getPropertyId()` |
| H09704 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1599) | `auth, …` |
| H09704 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1600) | `auth, …, null, roomDetails(typeId, …)` |
| H09704 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1600) | `typeId, …` |
| H09704 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1605) | `auth, … + property.getPropertyId()` |
| H09704 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1606) | `type` |
| H09704 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1607) | `auth, …` |
| H09704 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1608) | `auth, … + typeId` |
| H09704 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1609) | `auth, …` |
| H09704 | [dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1610) | `auth, …` |
| H09704 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1611) | `typeId, …` |
| H09704 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1612) | `auth, …, null, custom` |
| H09704 | [bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1620) | `auth, …` |
| H09704 | [physicalRooms.countByProperty_PropertyId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1623) | `property.getPropertyId()` |
| H09704 | [physicalRooms.countByProperty_PropertyIdAndStatus](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1623) | `property.getPropertyId(), …` |
| H09705 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1627) | `UserRole.ROOM_HOST` |
| H09705 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1627) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09705 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1627) | `owner` |
| H09705 | [createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1628) | `auth, typeDetails(property.getPropertyId())` |
| H09705 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1628) | `property.getPropertyId()` |
| H09705 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1629) | `typeId, …` |
| H09705 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1630) | `null, …, null, details` |
| H09705 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1630) | `token(account(UserRole.STAFF)), …, null, details` |
| H09705 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1630) | `account(UserRole.STAFF)` |
| H09705 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1630) | `UserRole.STAFF` |
| H09705 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1631) | `token(account(UserRole.ROOM_HOST)), …, null, details` |
| H09705 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1631) | `account(UserRole.ROOM_HOST)` |
| H09705 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1631) | `UserRole.ROOM_HOST` |
| H09705 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1633) | `auth, …, null, data` |
| H09705 | [physicalRooms.countByProperty_PropertyId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1635) | `property.getPropertyId()` |
| H09705 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1636) | `auth, …, null, details` |
| H09705 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1636) | `auth, …, null, roomDetails(typeId, …)` |
| H09705 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1636) | `typeId, …` |
| H09705 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1637) | `auth, …, null, roomDetails(typeId, …)` |
| H09705 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1637) | `typeId, …` |
| H09705 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1638) | `auth, …, null, roomDetails(typeId, …)` |
| H09705 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1638) | `typeId, …` |
| H09705 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1641) | `auth, …, secondId, roomDetails(typeId, …)` |
| H09705 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1641) | `typeId, …` |
| H09705 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1642) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09705 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1643) | `…` |
| H09705 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1644) | `auth, …, null, roomDetails(otherType.getRoomTypeId(), …)` |
| H09705 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1644) | `otherType.getRoomTypeId(), …` |
| H09705 | [physicalRooms.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1646) | `…` |
| H09705 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1647) | `auth, …, legacy.getRoomId(), roomDetails(typeId, …)` |
| H09705 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1647) | `typeId, …` |
| H09705 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1648) | `auth, …, legacy.getRoomId(), roomDetails(typeId, …)` |
| H09705 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1648) | `typeId, …` |
| H09705 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1649) | `token(account(UserRole.ROOM_HOST)), … + typeId` |
| H09705 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1649) | `account(UserRole.ROOM_HOST)` |
| H09705 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1649) | `UserRole.ROOM_HOST` |
| H09705 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1650) | `auth, …` |
| H09705 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1651) | `property` |
| H09705 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1651) | `auth, …, null, roomDetails(typeId, …)` |
| H09705 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1651) | `typeId, …` |
| H09706 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1659) | `UserRole.ROOM_HOST` |
| H09706 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1659) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09706 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1659) | `owner` |
| H09706 | [createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1660) | `auth, typeDetails(property.getPropertyId())` |
| H09706 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1660) | `property.getPropertyId()` |
| H09706 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1661) | `auth, …, null, roomDetails(typeId, …)` |
| H09706 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1661) | `typeId, …` |
| H09706 | [createMixedLayout](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1665) | `auth, property.getPropertyId(), java.util.List.of(mixedRoom(typeId, …, …))` |
| H09706 | [mixedRoom](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1665) | `typeId, …, …` |
| H09706 | [physicalRooms.countByProperty_PropertyId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1669) | `property.getPropertyId()` |
| H09706 | [deleteType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1669) | `auth, typeId` |
| H09707 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1673) | `UserRole.ROOM_HOST` |
| H09707 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1673) | `Property.builder().owner(owner).name(…).status(…).build()` |
| H09707 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1673) | `owner` |
| H09707 | [createType](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1674) | `auth, typeDetails(property.getPropertyId())` |
| H09707 | [typeDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1674) | `property.getPropertyId()` |
| H09707 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1675) | `auth, …, null, roomDetails(typeId, …)` |
| H09707 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1675) | `typeId, …` |
| H09707 | [roomDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1676) | `typeId, …` |
| H09707 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1678) | `auth, …, id, values` |
| H09707 | [bulkRooms](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1685) | `auth, …` |
| H09707 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1686) | `auth, …, id, null` |
| H09707 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1687) | `account(UserRole.ROOM_HOST)` |
| H09707 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1687) | `UserRole.ROOM_HOST` |
| H09707 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1687) | `other, …, id, values` |
| H09707 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1687) | `other, …, id, null` |
| H09707 | [bookings.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1688) | `…` |
| H09707 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1688) | `UserRole.USER` |
| H09707 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1690) | `auth, …, id, values` |
| H09707 | [roomWrite](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1690) | `auth, …, id, null` |
| H09707 | [hostGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1691) | `auth, … + typeId` |
| H09708 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1700) | `… + query` |
| H09708 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1702) | `request.GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09709 | [roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1706) | `token(account(UserRole.ROOM_HOST)), …` |
| H09709 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1706) | `account(UserRole.ROOM_HOST)` |
| H09709 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1706) | `UserRole.ROOM_HOST` |
| H09709 | [roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1712) | `null, …` |
| H09709 | [roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1713) | `token(account(UserRole.USER)), …` |
| H09709 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1713) | `account(UserRole.USER)` |
| H09709 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1713) | `UserRole.USER` |
| H09709 | [roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1714) | `token(account(UserRole.STAFF)), …` |
| H09709 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1714) | `account(UserRole.STAFF)` |
| H09709 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1714) | `UserRole.STAFF` |
| H09709 | [roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1715) | `token(account(UserRole.ADMIN)), …` |
| H09709 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1715) | `account(UserRole.ADMIN)` |
| H09709 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1715) | `UserRole.ADMIN` |
| H09710 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1719) | `UserRole.ROOM_HOST` |
| H09710 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1720) | `UserRole.ROOM_HOST` |
| H09710 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1721) | `Property.builder().owner(hostA).name(…).status(…).build()` |
| H09710 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1722) | `…` |
| H09710 | [roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1723) | `token(hostA), … + property.getPropertyId()` |
| H09710 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1723) | `hostA` |
| H09710 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1732) | `hostB` |
| H09710 | [roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1733) | `tokenB, … + hostA.getUserId()` |
| H09710 | [roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1737) | `tokenB, … + property.getPropertyId()` |
| H09710 | [roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1738) | `tokenB, …` |
| H09710 | [roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1739) | `tokenB, …` |
| H09711 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1743) | `UserRole.ROOM_HOST` |
| H09711 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1744) | `Property.builder().owner(existingHost).name(…).build()` |
| H09711 | [roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1745) | `token(existingHost), …` |
| H09711 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1745) | `existingHost` |
| H09711 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1748) | `UserRole.ROOM_HOST` |
| H09711 | [registrations.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1749) | `…` |
| H09711 | [roomTypeList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1750) | `token(pendingHost), …` |
| H09711 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1750) | `pendingHost` |
| H09712 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1761) | `… + query` |
| H09712 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1763) | `request.GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09713 | [viewingList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1767) | `token(account(UserRole.ROOM_HOST)), …` |
| H09713 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1767) | `account(UserRole.ROOM_HOST)` |
| H09713 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1767) | `UserRole.ROOM_HOST` |
| H09713 | [viewingList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1773) | `null, …` |
| H09713 | [viewingList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1774) | `token(account(UserRole.USER)), …` |
| H09713 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1774) | `account(UserRole.USER)` |
| H09713 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1774) | `UserRole.USER` |
| H09713 | [viewingList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1775) | `token(account(UserRole.STAFF)), …` |
| H09713 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1775) | `account(UserRole.STAFF)` |
| H09713 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1775) | `UserRole.STAFF` |
| H09713 | [viewingList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1776) | `token(account(UserRole.ADMIN)), …` |
| H09713 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1776) | `account(UserRole.ADMIN)` |
| H09713 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1776) | `UserRole.ADMIN` |
| H09714 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1780) | `UserRole.ROOM_HOST` |
| H09714 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1781) | `UserRole.ROOM_HOST` |
| H09714 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1782) | `UserRole.USER` |
| H09714 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1783) | `Property.builder().owner(hostA).name(…).build()` |
| H09714 | [roomTypes.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1784) | `RoomType.builder().property(property).roomType(…).price(new BigDecimal(…)).build()` |
| H09714 | [bookings.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1785) | `…` |
| H09714 | [viewingList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1787) | `token(hostA), …` |
| H09714 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1787) | `hostA` |
| H09714 | [viewingList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1794) | `token(hostB), … + hostA.getUserId()` |
| H09714 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1794) | `hostB` |
| H09715 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1801) | `UserRole.ROOM_HOST` |
| H09715 | [registrations.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1802) | `…` |
| H09715 | [viewingList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1803) | `token(host), …` |
| H09715 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1803) | `host` |
| H09715 | [properties.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1806) | `Property.builder().owner(host).name(…).build()` |
| H09715 | [viewingList](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1807) | `token(host), …` |
| H09715 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1807) | `host` |
| H09716 | [dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1813) | `null, …` |
| H09716 | [dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1814) | `token(account(UserRole.USER)), …` |
| H09716 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1814) | `account(UserRole.USER)` |
| H09716 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1814) | `UserRole.USER` |
| H09716 | [dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1815) | `token(account(UserRole.STAFF)), …` |
| H09716 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1815) | `account(UserRole.STAFF)` |
| H09716 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1815) | `UserRole.STAFF` |
| H09716 | [dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1816) | `token(account(UserRole.ADMIN)), …` |
| H09716 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1816) | `account(UserRole.ADMIN)` |
| H09716 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1816) | `UserRole.ADMIN` |
| H09717 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1826) | `…` |
| H09717 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1828) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09718 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1832) | `UserRole.USER` |
| H09718 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1832) | `UserRole.USER` |
| H09718 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1832) | `owner` |
| H09718 | [profileUpdate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1834) | `jwt, Map.of(…, …, …, …, …, …, …, …, …, image)` |
| H09718 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1843) | `HttpRequest.newBuilder(uri(…)).header(…, … + jwt).GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09718 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1843) | `…` |
| H09718 | [profileUpdate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1845) | `jwt, Map.of(…, …)` |
| H09719 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1850) | `UserRole.USER` |
| H09719 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1850) | `owner` |
| H09719 | [profileUpdate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1851) | `jwt, Map.of(…, …, …, …)` |
| H09719 | [profileUpdate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1852) | `jwt, Map.of(…, …, …, ….repeat(256))` |
| H09719 | [profileUpdate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1853) | `jwt, Map.of(…, …, …, …)` |
| H09719 | [profileUpdate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1854) | `jwt, Map.of(…, …, …, …)` |
| H09719 | [profileUpdate](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1856) | `null, Map.of(…, …)` |
| H09720 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1866) | `… + path` |
| H09720 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1868) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09721 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1877) | `… + path` |
| H09721 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1878) | `request.GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09722 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1886) | `UserRole.USER` |
| H09722 | [users.save](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1886) | `user` |
| H09724 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1901) | `… + id + …` |
| H09724 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1902) | `request.GET().build(), HttpResponse.BodyHandlers.ofByteArray()` |
| H09725 | [applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1906) | — |
| H09725 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1906) | `owner` |
| H09725 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1906) | — |
| H09725 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1907) | `jwt, …, fields` |
| H09725 | [identityImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1910) | `jwt, id` |
| H09725 | [identitySample](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1911) | — |
| H09725 | [identityImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1912) | `null, id` |
| H09725 | [identityImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1912) | `token(applicant()), id` |
| H09725 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1912) | `applicant()` |
| H09725 | [applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1912) | — |
| H09725 | [identityImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1912) | `token(account(UserRole.ROOM_HOST)), id` |
| H09725 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1912) | `account(UserRole.ROOM_HOST)` |
| H09725 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1912) | `UserRole.ROOM_HOST` |
| H09725 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1913) | `account(UserRole.STAFF)` |
| H09725 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1913) | `UserRole.STAFF` |
| H09725 | [identityImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1913) | `staff, id` |
| H09725 | [identityImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1913) | `token(account(UserRole.ADMIN)), id` |
| H09725 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1913) | `account(UserRole.ADMIN)` |
| H09725 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1913) | `UserRole.ADMIN` |
| H09725 | [hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1914) | `staff, …` |
| H09725 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1916) | `staff, … + id + …, Map.of(…, …, …, version, …, …, …, java.util.List.of(…))` |
| H09725 | [hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1917) | `jwt, …` |
| H09725 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1918) | `jwt, …, fields` |
| H09725 | [identityImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1918) | `staff, id` |
| H09725 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1919) | `owner.getUserId()` |
| H09726 | [applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1923) | — |
| H09726 | [hostApplications.saveAndFlush](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1923) | `legacy` |
| H09726 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1924) | `owner` |
| H09726 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1924) | `account(UserRole.STAFF)` |
| H09726 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1924) | `UserRole.STAFF` |
| H09726 | [identityImage](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1924) | `staff, legacy.getId()` |
| H09726 | [hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1925) | `staff, … + legacy.getId()` |
| H09726 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1926) | — |
| H09726 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1926) | `jwt, …, fields` |
| H09727 | [identitySample](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1934) | — |
| H09727 | [identitySample](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1934) | — |
| H09728 | [applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1937) | — |
| H09728 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1937) | `owner` |
| H09728 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1937) | — |
| H09728 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1938) | `jwt, …, fields` |
| H09728 | [hostApplications.findByUser_UserId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1938) | `owner.getUserId()` |
| H09728 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1939) | `jwt, …, fields` |
| H09728 | [identitySample](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1940) | — |
| H09728 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1940) | `jwt, …, fields` |
| H09728 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1942) | `… + id + …` |
| H09728 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1943) | `HttpRequest.newBuilder(endpoint).header(…, … + jwt).GET().build(), HttpResponse.BodyHandlers.ofByteArray()` |
| H09728 | [identitySample](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1944) | — |
| H09728 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1946) | `HttpRequest.newBuilder(endpoint).GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09728 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1947) | `HttpRequest.newBuilder(endpoint).header(…, … + token(applicant())).GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H09728 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1947) | `applicant()` |
| H09728 | [applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1947) | — |
| H09728 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1948) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09728 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1948) | `account(UserRole.STAFF)` |
| H09728 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1948) | `UserRole.STAFF` |
| H09729 | [applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1952) | — |
| H09729 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1952) | `owner` |
| H09729 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1952) | `applicant()` |
| H09729 | [applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1952) | — |
| H09729 | [hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1953) | `null, …` |
| H09729 | [hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1954) | `jwt, …` |
| H09729 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1955) | — |
| H09729 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1955) | `jwt, …, invalid` |
| H09729 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1956) | — |
| H09729 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1956) | `jwt, …, invalid` |
| H09729 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1957) | — |
| H09729 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1957) | `jwt, …, invalid` |
| H09729 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1958) | — |
| H09729 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1958) | `jwt, …, invalid` |
| H09729 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1959) | `jwt, …, hostApplicationFields()` |
| H09729 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1959) | — |
| H09729 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1962) | `jwt, …, hostApplicationFields()` |
| H09729 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1962) | — |
| H09729 | [hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1963) | `jwt, …` |
| H09729 | [hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1964) | `other, … + owner.getUserId()` |
| H09729 | [hostApplications.findByUser_UserId](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1965) | `owner.getUserId()` |
| H09729 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1966) | `account(UserRole.STAFF)` |
| H09729 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1966) | `UserRole.STAFF` |
| H09729 | [hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1967) | `other, … + id` |
| H09729 | [hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1968) | `staff, … + id` |
| H09729 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1969) | — |
| H09729 | [hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1972) | `jwt, …` |
| H09729 | [hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1973) | `staff, … + id + …` |
| H09729 | [hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1975) | `staff, …` |
| H09730 | [applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1980) | — |
| H09730 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1980) | `owner` |
| H09730 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1980) | `account(UserRole.STAFF)` |
| H09730 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1980) | `UserRole.STAFF` |
| H09730 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1981) | `jwt, …, hostApplicationFields()` |
| H09730 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1981) | — |
| H09730 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1982) | `jwt, … + id + …, Map.of(…, …, …, version)` |
| H09730 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1983) | `reviewer, … + id + …, Map.of(…, …, …, version)` |
| H09730 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1984) | `reviewer, … + id + …, Map.of(…, …, …, …, …, version, …, java.util.List.of(…, …, …))` |
| H09730 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1985) | — |
| H09730 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1985) | `jwt, …, fields` |
| H09730 | [hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1986) | `jwt, …` |
| H09730 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1988) | `jwt, …, fields` |
| H09730 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1990) | `reviewer, … + id + …, Map.of(…, …, …, …, …, false, …, pending.path(…).asLong())` |
| H09730 | [hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1991) | `jwt, …` |
| H09730 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1991) | `jwt, …, fields` |
| H09731 | [applicant](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1995) | — |
| H09731 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1995) | `owner` |
| H09731 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1995) | `account(UserRole.STAFF)` |
| H09731 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1995) | `UserRole.STAFF` |
| H09731 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1996) | `jwt, …, hostApplicationFields()` |
| H09731 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1996) | — |
| H09731 | [dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1997) | `jwt, …` |
| H09731 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L1999) | `reviewer, … + id + …, fields` |
| H09731 | [dashboard](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2001) | `jwt, …` |
| H09731 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2002) | `reviewer, … + id + …, fields` |
| H09731 | [hostApplicationPost](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2003) | `jwt, …, hostApplicationFields()` |
| H09731 | [hostApplicationFields](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2003) | — |
| H09731 | [hostApplicationGet](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2004) | `reviewer, …` |
| H09732 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2008) | `UserRole.ROOM_HOST` |
| H09732 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2008) | `owner` |
| H09732 | [token](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2008) | `account(UserRole.STAFF)` |
| H09732 | [account](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2008) | `UserRole.STAFF` |
| H09732 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2009) | — |
| H09732 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2010) | `host, badTime, true, false` |
| H09732 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2011) | — |
| H09732 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2012) | `host, dupQuiet, true, false` |
| H09732 | [registrationDetails](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2014) | — |
| H09732 | [submitRegistration](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2015) | `host, details, true, false` |
| H09732 | [assignFixture](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2019) | `staff, id` |
| H09732 | [client.send](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2028) | `…, HttpResponse.BodyHandlers.ofString()` |
| H09732 | [uri](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2028) | `… + id + …` |
| H09732 | [propertyDetail](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2033) | `host, …` |
| H09732 | [propertyEdit](../../src/test/java/org/hlrcs/HostDashboardTests.java#L2039) | `host, id` |
| H09733 | [payOs.enabled](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L80) | — |
| H09733 | [payOs.create](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L81) | `anyLong(), anyLong(), any()` |
| H09733 | [payOs.lookup](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L90) | `anyLong()` |
| H09733 | [payOs.verifyWebhook](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L91) | `any()` |
| H09734 | [user](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L103) | `UserRole.ROOM_HOST` |
| H09734 | [user](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L104) | `UserRole.ROOM_HOST` |
| H09734 | [plan](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L105) | `299000` |
| H09734 | [call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L107) | `user(UserRole.USER), …, ORDERS, input` |
| H09734 | [user](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L107) | `UserRole.USER` |
| H09734 | [call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L109) | `host, …, ORDERS, input` |
| H09734 | [data](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L111) | `created` |
| H09734 | [data](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L112) | `created` |
| H09734 | [data](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L113) | `created` |
| H09734 | [data](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L119) | `call(host, …, ORDERS, input)` |
| H09734 | [call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L119) | `host, …, ORDERS, input` |
| H09734 | [data](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L122) | `call(host, …, ORDERS + … + code, null)` |
| H09734 | [call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L122) | `host, …, ORDERS + … + code, null` |
| H09734 | [call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L123) | `other, …, ORDERS + … + code, null` |
| H09734 | [call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L124) | `null, …, WEBHOOK, event(code, …)` |
| H09734 | [event](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L124) | `code, …` |
| H09734 | [call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L128) | `null, …, WEBHOOK, event(code, …)` |
| H09734 | [event](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L128) | `code, …` |
| H09734 | [data](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L129) | `call(host, …, ORDERS + … + code + …, null)` |
| H09734 | [call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L129) | `host, …, ORDERS + … + code + …, null` |
| H09734 | [subscriptions.findTop50ByHostIdOrderByIdDesc](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L133) | `host.getUserId()` |
| H09734 | [catalog.saveAndFlush](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L137) | `plan` |
| H09734 | [request](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L139) | `null, …, WEBHOOK, event(code, …)` |
| H09734 | [event](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L139) | `code, …` |
| H09734 | [request](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L140) | `null, …, WEBHOOK, event(code, …)` |
| H09734 | [event](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L140) | `code, …` |
| H09734 | [subscriptions.findTop50ByHostIdOrderByIdDesc](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L144) | `host.getUserId()` |
| H09734 | [data](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L148) | `call(host, …, ORDERS + … + code, null)` |
| H09734 | [call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L148) | `host, …, ORDERS + … + code, null` |
| H09734 | [data](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L151) | `call(host, …, …, null)` |
| H09734 | [call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L151) | `host, …, …, null` |
| H09734 | [call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L154) | `host, …, …, null` |
| H09734 | [call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L155) | `host, …, …, null` |
| H09734 | [call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L156) | `host, …, …, null` |
| H09735 | [user](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L162) | `UserRole.ROOM_HOST` |
| H09735 | [plan](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L163) | `199000` |
| H09735 | [subscriptions.saveAndFlush](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L174) | `existing` |
| H09735 | [call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L176) | `host, …, ORDERS, Map.of(…, plan.getId(), …, plan.getRevision())` |
| H09735 | [data](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L178) | `created` |
| H09735 | [purchases.saveAndFlush](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L181) | `reserved` |
| H09735 | [service.reconcileOpenOrders](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L185) | — |
| H09735 | [service.reconcileOpenOrders](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L186) | — |
| H09735 | [subscriptions.findTop50ByHostIdOrderByIdDesc](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L187) | `host.getUserId()` |
| H09735 | [data](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L191) | `call(host, …, …, null)` |
| H09735 | [call](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L191) | `host, …, …, null` |
| H09736 | [users.saveAndFlush](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L202) | `…` |
| H09737 | [catalog.saveAndFlush](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L221) | `plan` |
| H09740 | [http.send](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L251) | `request(user, method, path, body), HttpResponse.BodyHandlers.ofString()` |
| H09740 | [request](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L251) | `user, method, path, body` |
| H09741 | [tokens.generateTokenFromUser](../../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L262) | `user` |
| H10283 | [auth.getCurrentUser](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L42) | — |
| H10283 | [gateway.enabled](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L43) | — |
| H10284 | [respond](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L50) | `200, json.writeValueAsString(Map.of(…, description))` |
| H10284 | [service.generate](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L52) | `facts` |
| H10284 | [service.generate](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L53) | `facts` |
| H10285 | [respond](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L66) | `200, json.writeValueAsString(Map.of(…, ….repeat(1001)))` |
| H10285 | [service.generate](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L67) | `facts` |
| H10286 | [gateway.enabled](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L73) | — |
| H10286 | [service.generate](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L74) | `facts` |
| H10287 | [gateway.describePlan](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L89) | `anyString(), anyString(), any()` |
| H10287 | [gateway.answer](../../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L90) | `body` |
| H10288 | [service.configureLegacyAccess](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L56) | `…, …` |
| H10289 | [service.access](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L63) | `42` |
| H10290 | [applications.findByUser_UserId](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L74) | `42` |
| H10290 | [service.access](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L76) | `42` |
| H10291 | [subscriptions.effective](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L85) | `eq(42), any(), any()` |
| H10291 | [service.access](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L87) | `42` |
| H10292 | [subscriptions.existsByHostIdAndStartsAtLessThanEqual](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L93) | `eq(42), any()` |
| H10292 | [service.access](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L94) | `42` |
| H10292 | [subscriptions.existsByHostIdAndStartsAtLessThanEqual](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L96) | `eq(42), any()` |
| H10292 | [service.configureLegacyAccess](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L97) | `…, …` |
| H10292 | [service.access](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L98) | `42` |
| H10293 | [users.findForRegistrationUpdate](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L104) | `42` |
| H10293 | [auth.getCurrentUser](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L105) | — |
| H10293 | [subscriptions.save](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L106) | `any(HostSubscription.class)` |
| H10293 | [subscriptions.existsByHostIdAndStartsAtLessThanEqual](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L110) | `eq(42), any()` |
| H10293 | [service.revoke](../../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L114) | `42` |
