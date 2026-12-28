# Danh mục tệp

Tra mã F ở đầu tệp. Mỗi tệp thuộc một nhóm tra cứu chính. Số cạnh đến là tham chiếu nhận diện được, không đủ để kết luận tệp không được dùng khi số này bằng 0. Spring có thể tạo bean qua quét package, còn Expo định tuyến theo tên tệp. Xem [cấu trúc](PROJECT_STRUCTURE.md) để biết nơi import cụ thể.

## M01 · Điện, nước và phí dịch vụ

| ID và nguồn | Phạm vi | Hàm | UI | API Spring | Tham chiếu đến | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [F00001 docs/migrations/2026-11-26-utility-module-separation.sql](../docs/migrations/2026-11-26-utility-module-separation.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F00111 frontend/scripts/check-room-utilities.cjs](../frontend/scripts/check-room-utilities.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00237 frontend/src/components/RoomUtilitiesPage.jsx](../frontend/src/components/RoomUtilitiesPage.jsx) | Web React | 31 | 34 | 0 | 1 | 9 |
| [F00423 frontend/src/components/utilities/ElectricityReadingTable.jsx](../frontend/src/components/utilities/ElectricityReadingTable.jsx) | Web React | 4 | 12 | 0 | 1 | 5 |
| [F00424 frontend/src/components/utilities/UtilityFilters.jsx](../frontend/src/components/utilities/UtilityFilters.jsx) | Web React | 1 | 6 | 0 | 2 | 1 |
| [F00425 frontend/src/components/utilities/UtilityHistoryDrawer.jsx](../frontend/src/components/utilities/UtilityHistoryDrawer.jsx) | Web React | 1 | 3 | 0 | 2 | 5 |
| [F00426 frontend/src/components/utilities/UtilityMeterBaselineModal.jsx](../frontend/src/components/utilities/UtilityMeterBaselineModal.jsx) | Web React | 2 | 9 | 0 | 2 | 2 |
| [F00427 frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx](../frontend/src/components/utilities/UtilityNotifyReadingsModal.jsx) | Web React | 2 | 4 | 0 | 2 | 4 |
| [F00428 frontend/src/components/utilities/UtilityPeriodBanner.jsx](../frontend/src/components/utilities/UtilityPeriodBanner.jsx) | Web React | 1 | 2 | 0 | 2 | 1 |
| [F00429 frontend/src/components/utilities/UtilityPeriodFilters.jsx](../frontend/src/components/utilities/UtilityPeriodFilters.jsx) | Web React | 1 | 7 | 0 | 0 | 1 |
| [F00430 frontend/src/components/utilities/UtilitySaveFooter.jsx](../frontend/src/components/utilities/UtilitySaveFooter.jsx) | Web React | 1 | 3 | 0 | 0 | 2 |
| [F00431 frontend/src/components/utilities/UtilityStatistics.jsx](../frontend/src/components/utilities/UtilityStatistics.jsx) | Web React | 1 | 1 | 0 | 0 | 2 |
| [F00432 frontend/src/components/utilities/UtilityStatusBadge.jsx](../frontend/src/components/utilities/UtilityStatusBadge.jsx) | Web React | 1 | 0 | 0 | 5 | 0 |
| [F00433 frontend/src/components/utilities/UtilityTableFooter.jsx](../frontend/src/components/utilities/UtilityTableFooter.jsx) | Web React | 1 | 3 | 0 | 2 | 2 |
| [F00434 frontend/src/components/utilities/WaterCalculationMethodSelector.jsx](../frontend/src/components/utilities/WaterCalculationMethodSelector.jsx) | Web React | 1 | 3 | 0 | 2 | 1 |
| [F00435 frontend/src/components/utilities/WaterFixedFeeTable.jsx](../frontend/src/components/utilities/WaterFixedFeeTable.jsx) | Web React | 1 | 4 | 0 | 1 | 5 |
| [F00436 frontend/src/components/utilities/WaterMeterReadingTable.jsx](../frontend/src/components/utilities/WaterMeterReadingTable.jsx) | Web React | 4 | 12 | 0 | 1 | 5 |
| [F00437 frontend/src/components/utilities/WaterPerPersonTable.jsx](../frontend/src/components/utilities/WaterPerPersonTable.jsx) | Web React | 1 | 4 | 0 | 1 | 5 |
| [F00476 frontend/src/pages/host/ElectricityManagementPage.jsx](../frontend/src/pages/host/ElectricityManagementPage.jsx) | Web React | 21 | 33 | 0 | 1 | 15 |
| [F00477 frontend/src/pages/host/ElectricitySettingsPage.jsx](../frontend/src/pages/host/ElectricitySettingsPage.jsx) | Web React | 5 | 11 | 0 | 1 | 10 |
| [F00494 frontend/src/pages/host/UtilityConfigurationPage.jsx](../frontend/src/pages/host/UtilityConfigurationPage.jsx) | Web React | 5 | 13 | 0 | 1 | 11 |
| [F00495 frontend/src/pages/host/WaterManagementPage.jsx](../frontend/src/pages/host/WaterManagementPage.jsx) | Web React | 21 | 33 | 0 | 1 | 18 |
| [F00496 frontend/src/pages/host/WaterSettingsPage.jsx](../frontend/src/pages/host/WaterSettingsPage.jsx) | Web React | 5 | 13 | 0 | 1 | 10 |
| [F00612 frontend/src/services/room-utilities.js](../frontend/src/services/room-utilities.js) | Web React | 25 | 0 | 0 | 8 | 1 |
| [F00635 frontend/src/services/utilities-v2.js](../frontend/src/services/utilities-v2.js) | Web React | 20 | 0 | 0 | 25 | 2 |
| [F00719 frontend/src/styles/host-utilities-v2.css](../frontend/src/styles/host-utilities-v2.css) | Web React | 0 | 0 | 0 | 5 | 0 |
| [F00770 frontend/src/styles/room-utilities.css](../frontend/src/styles/room-utilities.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00893 frontend/tests/room-utilities.test.js](../frontend/tests/room-utilities.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00923 frontend/tests/utilities-v2.test.js](../frontend/tests/utilities-v2.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 2 |
| [F00984 mobile/src/app/host/utilities.tsx](../mobile/src/app/host/utilities.tsx) | Mobile Expo | 17 | 42 | 0 | 0 | 18 |
| [F01087 mobile/src/components/host/utilities-sheets.tsx](../mobile/src/components/host/utilities-sheets.tsx) | Mobile Expo | 7 | 35 | 0 | 2 | 5 |
| [F01088 mobile/src/components/host/utility-room-card.tsx](../mobile/src/components/host/utility-room-card.tsx) | Mobile Expo | 1 | 15 | 0 | 1 | 5 |
| [F01200 mobile/src/services/room-utilities-api.ts](../mobile/src/services/room-utilities-api.ts) | Mobile Expo | 3 | 0 | 0 | 1 | 2 |
| [F01201 mobile/src/services/room-utilities-draft.ts](../mobile/src/services/room-utilities-draft.ts) | Mobile Expo | 4 | 0 | 0 | 1 | 0 |
| [F01202 mobile/src/services/room-utilities-draft.web.ts](../mobile/src/services/room-utilities-draft.web.ts) | Mobile Expo | 4 | 0 | 0 | 0 | 0 |
| [F01203 mobile/src/services/room-utilities.ts](../mobile/src/services/room-utilities.ts) | Mobile Expo | 35 | 0 | 0 | 11 | 0 |
| [F01232 mobile/tests/room-utilities.test.ts](../mobile/tests/room-utilities.test.ts) | Kiểm thử | 3 | 0 | 0 | 0 | 0 |
| [F01280 sql/migrations/20261121_room_utility_readings.sql](../sql/migrations/20261121_room_utility_readings.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01294 sql/migrations/20261129_room_type_water_calculation_method.sql](../sql/migrations/20261129_room_type_water_calculation_method.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01396 src/main/java/org/hlrcs/controller/RoomUtilityController.java](../src/main/java/org/hlrcs/controller/RoomUtilityController.java) | Backend Spring Boot | 2 | 0 | 2 | 0 | 3 |
| [F01405 src/main/java/org/hlrcs/controller/UtilityModuleController.java](../src/main/java/org/hlrcs/controller/UtilityModuleController.java) | Backend Spring Boot | 11 | 0 | 11 | 0 | 6 |
| [F01468 src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java](../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 1 |
| [F01475 src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java](../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java) | Backend Spring Boot | 1 | 0 | 0 | 3 | 2 |
| [F01548 src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java](../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java) | Backend Spring Boot | 3 | 0 | 0 | 8 | 0 |
| [F01570 src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java](../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java) | Backend Spring Boot | 0 | 0 | 0 | 9 | 0 |
| [F01571 src/main/java/org/hlrcs/entity/RoomUtilityReading.java](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java) | Backend Spring Boot | 6 | 0 | 0 | 8 | 0 |
| [F01672 src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java](../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java) | Backend Spring Boot | 3 | 0 | 0 | 1 | 1 |
| [F01692 src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java](../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java) | Backend Spring Boot | 3 | 0 | 0 | 1 | 1 |
| [F01693 src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java](../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java) | Backend Spring Boot | 6 | 0 | 0 | 4 | 1 |
| [F01817 src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java](../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java) | Backend Spring Boot | 10 | 0 | 0 | 3 | 16 |
| [F01846 src/main/java/org/hlrcs/service/RoomUtilityService.java](../src/main/java/org/hlrcs/service/RoomUtilityService.java) | Backend Spring Boot | 22 | 0 | 0 | 1 | 18 |
| [F01868 src/main/java/org/hlrcs/service/UtilityModuleService.java](../src/main/java/org/hlrcs/service/UtilityModuleService.java) | Backend Spring Boot | 38 | 0 | 0 | 2 | 20 |
| [F01940 src/test/java/org/hlrcs/UtilityModuleSeparationTests.java](../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java) | Kiểm thử | 6 | 0 | 0 | 0 | 3 |

## M02 · Thanh toán, hóa đơn và đặt cọc

| ID và nguồn | Phạm vi | Hàm | UI | API Spring | Tham chiếu đến | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [F00002 docs/migrations/2026-11-27-billing-dispatch-tenant-portal.sql](../docs/migrations/2026-11-27-billing-dispatch-tenant-portal.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F00003 docs/migrations/2026-11-27-billing-vietqr-reconciliation.sql](../docs/migrations/2026-11-27-billing-vietqr-reconciliation.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F00020 document-ai-service/app/reconciliation/__init__.py](../document-ai-service/app/reconciliation/__init__.py) | Dịch vụ xử lý tài liệu | 0 | 0 | 0 | 0 | 0 |
| [F00021 document-ai-service/app/reconciliation/parser.py](../document-ai-service/app/reconciliation/parser.py) | Dịch vụ xử lý tài liệu | 5 | 0 | 0 | 2 | 0 |
| [F00100 frontend/scripts/check-room-billing.cjs](../frontend/scripts/check-room-billing.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00172 frontend/src/components/DepositContactFields.jsx](../frontend/src/components/DepositContactFields.jsx) | Web React | 3 | 0 | 0 | 2 | 0 |
| [F00221 frontend/src/components/RoomBillingDialogs.jsx](../frontend/src/components/RoomBillingDialogs.jsx) | Web React | 0 | 0 | 0 | 0 | 4 |
| [F00222 frontend/src/components/RoomBillingPage.jsx](../frontend/src/components/RoomBillingPage.jsx) | Web React | 44 | 66 | 0 | 2 | 26 |
| [F00224 frontend/src/components/RoomDepositDialogs.jsx](../frontend/src/components/RoomDepositDialogs.jsx) | Web React | 0 | 0 | 0 | 1 | 4 |
| [F00225 frontend/src/components/RoomDepositTools.jsx](../frontend/src/components/RoomDepositTools.jsx) | Web React | 5 | 9 | 0 | 1 | 6 |
| [F00239 frontend/src/components/SepayLinkGuide.jsx](../frontend/src/components/SepayLinkGuide.jsx) | Web React | 5 | 24 | 0 | 1 | 2 |
| [F00240 frontend/src/components/SepaySettings.jsx](../frontend/src/components/SepaySettings.jsx) | Web React | 21 | 44 | 0 | 1 | 8 |
| [F00282 frontend/src/components/billing/BillingDetailDrawer.jsx](../frontend/src/components/billing/BillingDetailDrawer.jsx) | Web React | 17 | 51 | 0 | 2 | 12 |
| [F00283 frontend/src/components/billing/BillingDraftDrawer.jsx](../frontend/src/components/billing/BillingDraftDrawer.jsx) | Web React | 10 | 21 | 0 | 2 | 8 |
| [F00284 frontend/src/components/billing/BillingFilterBar.jsx](../frontend/src/components/billing/BillingFilterBar.jsx) | Web React | 3 | 13 | 0 | 1 | 3 |
| [F00285 frontend/src/components/billing/BillingInvoiceTable.jsx](../frontend/src/components/billing/BillingInvoiceTable.jsx) | Web React | 6 | 13 | 0 | 0 | 5 |
| [F00286 frontend/src/components/billing/BillingKpiCards.jsx](../frontend/src/components/billing/BillingKpiCards.jsx) | Web React | 1 | 2 | 0 | 1 | 2 |
| [F00287 frontend/src/components/billing/BillingPageHeader.jsx](../frontend/src/components/billing/BillingPageHeader.jsx) | Web React | 1 | 1 | 0 | 1 | 0 |
| [F00288 frontend/src/components/billing/BillingPaymentForm.jsx](../frontend/src/components/billing/BillingPaymentForm.jsx) | Web React | 4 | 7 | 0 | 0 | 3 |
| [F00289 frontend/src/components/billing/BillingPendingConfirmationsTab.jsx](../frontend/src/components/billing/BillingPendingConfirmationsTab.jsx) | Web React | 8 | 20 | 0 | 0 | 6 |
| [F00290 frontend/src/components/billing/BillingPendingList.jsx](../frontend/src/components/billing/BillingPendingList.jsx) | Web React | 14 | 20 | 0 | 0 | 6 |
| [F00291 frontend/src/components/billing/BillingPeriodBanner.jsx](../frontend/src/components/billing/BillingPeriodBanner.jsx) | Web React | 1 | 4 | 0 | 1 | 3 |
| [F00292 frontend/src/components/billing/BillingQuickFilters.jsx](../frontend/src/components/billing/BillingQuickFilters.jsx) | Web React | 1 | 1 | 0 | 1 | 0 |
| [F00293 frontend/src/components/billing/BillingScheduleDrawer.jsx](../frontend/src/components/billing/BillingScheduleDrawer.jsx) | Web React | 1 | 3 | 0 | 2 | 4 |
| [F00294 frontend/src/components/billing/BillingSendModal.jsx](../frontend/src/components/billing/BillingSendModal.jsx) | Web React | 5 | 11 | 0 | 1 | 4 |
| [F00295 frontend/src/components/billing/BillingSeparatedTable.jsx](../frontend/src/components/billing/BillingSeparatedTable.jsx) | Web React | 11 | 35 | 0 | 1 | 4 |
| [F00296 frontend/src/components/billing/BillingStatusBadge.jsx](../frontend/src/components/billing/BillingStatusBadge.jsx) | Web React | 1 | 0 | 0 | 4 | 1 |
| [F00297 frontend/src/components/billing/BillingUnifiedRoomTable.jsx](../frontend/src/components/billing/BillingUnifiedRoomTable.jsx) | Web React | 3 | 19 | 0 | 0 | 5 |
| [F00298 frontend/src/components/billing/BillingUtilityProgressBar.jsx](../frontend/src/components/billing/BillingUtilityProgressBar.jsx) | Web React | 1 | 1 | 0 | 1 | 1 |
| [F00299 frontend/src/components/billing/InvoiceCreateConfirmModal.jsx](../frontend/src/components/billing/InvoiceCreateConfirmModal.jsx) | Web React | 5 | 8 | 0 | 1 | 5 |
| [F00300 frontend/src/components/billing/InvoicePaymentQR.jsx](../frontend/src/components/billing/InvoicePaymentQR.jsx) | Web React | 2 | 7 | 0 | 2 | 3 |
| [F00301 frontend/src/components/billing/InvoicePreview.jsx](../frontend/src/components/billing/InvoicePreview.jsx) | Web React | 2 | 0 | 0 | 1 | 4 |
| [F00302 frontend/src/components/billing/MissingUtilityDrawer.jsx](../frontend/src/components/billing/MissingUtilityDrawer.jsx) | Web React | 1 | 4 | 0 | 1 | 4 |
| [F00303 frontend/src/components/billing/PaymentConnectionStatus.jsx](../frontend/src/components/billing/PaymentConnectionStatus.jsx) | Web React | 1 | 1 | 0 | 1 | 1 |
| [F00304 frontend/src/components/billing/RecordPaymentDialog.jsx](../frontend/src/components/billing/RecordPaymentDialog.jsx) | Web React | 5 | 9 | 0 | 1 | 4 |
| [F00305 frontend/src/components/billing/RentCycleDetailDrawer.jsx](../frontend/src/components/billing/RentCycleDetailDrawer.jsx) | Web React | 2 | 8 | 0 | 1 | 6 |
| [F00306 frontend/src/components/billing/host-billing-helpers.js](../frontend/src/components/billing/host-billing-helpers.js) | Web React | 13 | 0 | 0 | 7 | 1 |
| [F00320 frontend/src/components/deposit/RoomListingQRModal.jsx](../frontend/src/components/deposit/RoomListingQRModal.jsx) | Web React | 7 | 14 | 0 | 1 | 4 |
| [F00321 frontend/src/components/deposit/room-listing-qr-helpers.js](../frontend/src/components/deposit/room-listing-qr-helpers.js) | Web React | 5 | 0 | 0 | 2 | 0 |
| [F00355 frontend/src/components/payment/AssignPropertyAccountDialog.jsx](../frontend/src/components/payment/AssignPropertyAccountDialog.jsx) | Web React | 7 | 6 | 0 | 1 | 3 |
| [F00356 frontend/src/components/payment/BankAccountDialog.jsx](../frontend/src/components/payment/BankAccountDialog.jsx) | Web React | 14 | 27 | 0 | 2 | 7 |
| [F00357 frontend/src/components/payment/BankAccountFormDrawer.jsx](../frontend/src/components/payment/BankAccountFormDrawer.jsx) | Web React | 0 | 0 | 0 | 0 | 1 |
| [F00358 frontend/src/components/payment/BankAccountPreview.jsx](../frontend/src/components/payment/BankAccountPreview.jsx) | Web React | 1 | 2 | 0 | 1 | 2 |
| [F00359 frontend/src/components/payment/BankCombobox.jsx](../frontend/src/components/payment/BankCombobox.jsx) | Web React | 10 | 7 | 0 | 1 | 3 |
| [F00360 frontend/src/components/payment/BankLogo.jsx](../frontend/src/components/payment/BankLogo.jsx) | Web React | 1 | 1 | 0 | 5 | 0 |
| [F00361 frontend/src/components/payment/InvoiceDisplaySettingsTab.jsx](../frontend/src/components/payment/InvoiceDisplaySettingsTab.jsx) | Web React | 2 | 9 | 0 | 0 | 2 |
| [F00362 frontend/src/components/payment/PropertyAssignmentSection.jsx](../frontend/src/components/payment/PropertyAssignmentSection.jsx) | Web React | 8 | 4 | 0 | 1 | 1 |
| [F00363 frontend/src/components/payment/PropertyPaymentTab.jsx](../frontend/src/components/payment/PropertyPaymentTab.jsx) | Web React | 9 | 11 | 0 | 0 | 4 |
| [F00364 frontend/src/components/payment/ReceivingAccountsSection.jsx](../frontend/src/components/payment/ReceivingAccountsSection.jsx) | Web React | 24 | 29 | 0 | 1 | 10 |
| [F00365 frontend/src/components/payment/bank-account-helpers.js](../frontend/src/components/payment/bank-account-helpers.js) | Web React | 11 | 0 | 0 | 7 | 0 |
| [F00366 frontend/src/components/payment/sepay-helpers.js](../frontend/src/components/payment/sepay-helpers.js) | Web React | 12 | 0 | 0 | 5 | 0 |
| [F00387 frontend/src/components/public-deposit/PaymentCheckoutDialog.jsx](../frontend/src/components/public-deposit/PaymentCheckoutDialog.jsx) | Web React | 8 | 17 | 0 | 1 | 6 |
| [F00388 frontend/src/components/public-deposit/PublicDepositPrimitives.jsx](../frontend/src/components/public-deposit/PublicDepositPrimitives.jsx) | Web React | 3 | 0 | 0 | 4 | 1 |
| [F00389 frontend/src/components/public-deposit/RoomDetailDialog.jsx](../frontend/src/components/public-deposit/RoomDetailDialog.jsx) | Web React | 7 | 10 | 0 | 1 | 5 |
| [F00390 frontend/src/components/public-deposit/public-deposit-helpers.js](../frontend/src/components/public-deposit/public-deposit-helpers.js) | Web React | 13 | 0 | 0 | 7 | 0 |
| [F00401 frontend/src/components/subscription/PlanBankTransfer.jsx](../frontend/src/components/subscription/PlanBankTransfer.jsx) | Web React | 2 | 3 | 0 | 1 | 1 |
| [F00403 frontend/src/components/subscription/PlanPaymentModal.jsx](../frontend/src/components/subscription/PlanPaymentModal.jsx) | Web React | 1 | 17 | 0 | 1 | 5 |
| [F00409 frontend/src/components/subscription/payment-helpers.js](../frontend/src/components/subscription/payment-helpers.js) | Web React | 7 | 0 | 0 | 3 | 1 |
| [F00415 frontend/src/components/tenant-billing/TenantInvoiceDetailModal.jsx](../frontend/src/components/tenant-billing/TenantInvoiceDetailModal.jsx) | Web React | 2 | 11 | 0 | 1 | 6 |
| [F00416 frontend/src/components/tenant-billing/TenantInvoiceList.jsx](../frontend/src/components/tenant-billing/TenantInvoiceList.jsx) | Web React | 1 | 3 | 0 | 1 | 4 |
| [F00417 frontend/src/components/tenant-billing/TenantOutstandingSummary.jsx](../frontend/src/components/tenant-billing/TenantOutstandingSummary.jsx) | Web React | 1 | 3 | 0 | 1 | 2 |
| [F00418 frontend/src/components/tenant-billing/TenantPaymentHistory.jsx](../frontend/src/components/tenant-billing/TenantPaymentHistory.jsx) | Web React | 1 | 3 | 0 | 1 | 4 |
| [F00419 frontend/src/components/tenant-billing/TenantPaymentSubmitModal.jsx](../frontend/src/components/tenant-billing/TenantPaymentSubmitModal.jsx) | Web React | 4 | 10 | 0 | 1 | 4 |
| [F00420 frontend/src/components/tenant-billing/tenant-billing-helpers.js](../frontend/src/components/tenant-billing/tenant-billing-helpers.js) | Web React | 13 | 0 | 0 | 6 | 2 |
| [F00478 frontend/src/pages/host/HostBillingPage.jsx](../frontend/src/pages/host/HostBillingPage.jsx) | Web React | 2 | 2 | 0 | 1 | 8 |
| [F00479 frontend/src/pages/host/HostBillingSettingsPage.jsx](../frontend/src/pages/host/HostBillingSettingsPage.jsx) | Web React | 1 | 0 | 0 | 1 | 2 |
| [F00481 frontend/src/pages/host/HostInvoiceAccountsPage.jsx](../frontend/src/pages/host/HostInvoiceAccountsPage.jsx) | Web React | 1 | 1 | 0 | 1 | 0 |
| [F00513 frontend/src/pages/public/RoomDepositPage.jsx](../frontend/src/pages/public/RoomDepositPage.jsx) | Web React | 15 | 15 | 0 | 1 | 8 |
| [F00585 frontend/src/services/payment-settings.js](../frontend/src/services/payment-settings.js) | Web React | 33 | 0 | 0 | 11 | 1 |
| [F00603 frontend/src/services/room-billing.js](../frontend/src/services/room-billing.js) | Web React | 53 | 0 | 0 | 35 | 1 |
| [F00605 frontend/src/services/room-deposits.js](../frontend/src/services/room-deposits.js) | Web React | 19 | 0 | 0 | 7 | 1 |
| [F00648 frontend/src/styles/bank-account-dialog.css](../frontend/src/styles/bank-account-dialog.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00684 frontend/src/styles/host-billing-redesign.css](../frontend/src/styles/host-billing-redesign.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00724 frontend/src/styles/invoice-detail-drawer.css](../frontend/src/styles/invoice-detail-drawer.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00739 frontend/src/styles/payment-settings.css](../frontend/src/styles/payment-settings.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00752 frontend/src/styles/public-deposit.css](../frontend/src/styles/public-deposit.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00759 frontend/src/styles/room-billing.css](../frontend/src/styles/room-billing.css) | Web React | 0 | 0 | 0 | 3 | 0 |
| [F00762 frontend/src/styles/room-deposits.css](../frontend/src/styles/room-deposits.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00775 frontend/src/styles/sepay-link-guide.css](../frontend/src/styles/sepay-link-guide.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00776 frontend/src/styles/sepay-settings.css](../frontend/src/styles/sepay-settings.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00847 frontend/tests/host-billing-redesign.test.js](../frontend/tests/host-billing-redesign.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00851 frontend/tests/host-plan-payment.test.js](../frontend/tests/host-plan-payment.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00857 frontend/tests/invoice-detail-drawer.test.js](../frontend/tests/invoice-detail-drawer.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00870 frontend/tests/payment-settings.test.js](../frontend/tests/payment-settings.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 2 |
| [F00879 frontend/tests/public-deposit-redesign.test.js](../frontend/tests/public-deposit-redesign.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00886 frontend/tests/room-billing.test.js](../frontend/tests/room-billing.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00888 frontend/tests/room-deposit-status.test.js](../frontend/tests/room-deposit-status.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 2 |
| [F00898 frontend/tests/sepay-and-qr-redesign.test.js](../frontend/tests/sepay-and-qr-redesign.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 2 |
| [F00968 mobile/src/app/host/billing.tsx](../mobile/src/app/host/billing.tsx) | Mobile Expo | 20 | 39 | 0 | 0 | 17 |
| [F00974 mobile/src/app/host/payment-settings.tsx](../mobile/src/app/host/payment-settings.tsx) | Mobile Expo | 8 | 17 | 0 | 0 | 3 |
| [F01042 mobile/src/components/host/billing-sheets.tsx](../mobile/src/components/host/billing-sheets.tsx) | Mobile Expo | 13 | 52 | 0 | 2 | 5 |
| [F01159 mobile/src/services/host-payment-settings.ts](../mobile/src/services/host-payment-settings.ts) | Mobile Expo | 5 | 0 | 0 | 1 | 2 |
| [F01170 mobile/src/services/payment-qr-utils.ts](../mobile/src/services/payment-qr-utils.ts) | Mobile Expo | 5 | 0 | 0 | 1 | 0 |
| [F01171 mobile/src/services/payment-qr-utils.web.ts](../mobile/src/services/payment-qr-utils.web.ts) | Mobile Expo | 4 | 0 | 0 | 0 | 0 |
| [F01188 mobile/src/services/room-billing-api.ts](../mobile/src/services/room-billing-api.ts) | Mobile Expo | 10 | 0 | 0 | 3 | 2 |
| [F01189 mobile/src/services/room-billing-export.ts](../mobile/src/services/room-billing-export.ts) | Mobile Expo | 1 | 0 | 0 | 1 | 1 |
| [F01190 mobile/src/services/room-billing-export.web.ts](../mobile/src/services/room-billing-export.web.ts) | Mobile Expo | 1 | 0 | 0 | 0 | 1 |
| [F01191 mobile/src/services/room-billing.ts](../mobile/src/services/room-billing.ts) | Mobile Expo | 25 | 0 | 0 | 7 | 0 |
| [F01207 mobile/src/services/tenant-billing-format.ts](../mobile/src/services/tenant-billing-format.ts) | Mobile Expo | 4 | 0 | 0 | 1 | 0 |
| [F01208 mobile/src/services/tenant-billing.ts](../mobile/src/services/tenant-billing.ts) | Mobile Expo | 6 | 0 | 0 | 3 | 2 |
| [F01222 mobile/tests/payment-settings.test.ts](../mobile/tests/payment-settings.test.ts) | Kiểm thử | 1 | 0 | 0 | 0 | 0 |
| [F01228 mobile/tests/room-billing.test.ts](../mobile/tests/room-billing.test.ts) | Kiểm thử | 1 | 0 | 0 | 0 | 0 |
| [F01237 mobile/tests/tenant-billing.test.ts](../mobile/tests/tenant-billing.test.ts) | Kiểm thử | 1 | 0 | 0 | 0 | 0 |
| [F01245 scripts/billing-test-data.ps1](../scripts/billing-test-data.ps1) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F01278 sql/migrations/20261121_room_billing.sql](../sql/migrations/20261121_room_billing.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01285 sql/migrations/20261127_payment_settings_vietqr.sql](../sql/migrations/20261127_payment_settings_vietqr.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01287 sql/migrations/20261127_sepay_bankhub_phase2.sql](../sql/migrations/20261127_sepay_bankhub_phase2.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01288 sql/migrations/20261128_manual_payment_confirmation.sql](../sql/migrations/20261128_manual_payment_confirmation.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01289 sql/migrations/20261129_invoice_email_delivery.sql](../sql/migrations/20261129_invoice_email_delivery.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01290 sql/migrations/20261129_invoice_payment_snapshot_metadata.sql](../sql/migrations/20261129_invoice_payment_snapshot_metadata.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01295 sql/migrations/20261129_separate_rent_and_utility_invoices.sql](../sql/migrations/20261129_separate_rent_and_utility_invoices.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01300 sql/migrations/20261202_room_deposits.sql](../sql/migrations/20261202_room_deposits.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01301 sql/migrations/20261202_sepay_personal_api.sql](../sql/migrations/20261202_sepay_personal_api.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01304 sql/migrations/20261208_host_plan_payos.sql](../sql/migrations/20261208_host_plan_payos.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01306 sql/migrations/20261210_deposit_cash_email.sql](../sql/migrations/20261210_deposit_cash_email.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01307 sql/migrations/20261210_host_plan_inline_vietqr.sql](../sql/migrations/20261210_host_plan_inline_vietqr.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01309 sql/migrations/20261210_sepay_shared_billing.sql](../sql/migrations/20261210_sepay_shared_billing.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01310 sql/migrations/20261214_deposit_outcome_emails.sql](../sql/migrations/20261214_deposit_outcome_emails.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01313 sql/migrations/20261214_unified_property_payment_account.sql](../sql/migrations/20261214_unified_property_payment_account.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01314 sql/migrations/20261214_unified_property_payment_audit_and_rollback.sql](../sql/migrations/20261214_unified_property_payment_audit_and_rollback.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01335 src/main/java/org/hlrcs/configuration/PaymentQrSchema.java](../src/main/java/org/hlrcs/configuration/PaymentQrSchema.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 1 |
| [F01347 src/main/java/org/hlrcs/controller/BankDirectoryController.java](../src/main/java/org/hlrcs/controller/BankDirectoryController.java) | Backend Spring Boot | 2 | 0 | 2 | 0 | 2 |
| [F01348 src/main/java/org/hlrcs/controller/BankWebhookController.java](../src/main/java/org/hlrcs/controller/BankWebhookController.java) | Backend Spring Boot | 1 | 0 | 1 | 0 | 2 |
| [F01362 src/main/java/org/hlrcs/controller/HostBankAccountController.java](../src/main/java/org/hlrcs/controller/HostBankAccountController.java) | Backend Spring Boot | 10 | 0 | 20 | 0 | 4 |
| [F01363 src/main/java/org/hlrcs/controller/HostBillingSettingsController.java](../src/main/java/org/hlrcs/controller/HostBillingSettingsController.java) | Backend Spring Boot | 3 | 0 | 3 | 0 | 2 |
| [F01365 src/main/java/org/hlrcs/controller/HostInvoicePaymentSettingsController.java](../src/main/java/org/hlrcs/controller/HostInvoicePaymentSettingsController.java) | Backend Spring Boot | 3 | 0 | 3 | 0 | 2 |
| [F01367 src/main/java/org/hlrcs/controller/HostPaymentSubmissionController.java](../src/main/java/org/hlrcs/controller/HostPaymentSubmissionController.java) | Backend Spring Boot | 6 | 0 | 6 | 0 | 3 |
| [F01371 src/main/java/org/hlrcs/controller/HostPropertyPaymentSettingsController.java](../src/main/java/org/hlrcs/controller/HostPropertyPaymentSettingsController.java) | Backend Spring Boot | 5 | 0 | 5 | 0 | 2 |
| [F01377 src/main/java/org/hlrcs/controller/InvoicePaymentController.java](../src/main/java/org/hlrcs/controller/InvoicePaymentController.java) | Backend Spring Boot | 6 | 0 | 7 | 0 | 6 |
| [F01382 src/main/java/org/hlrcs/controller/PaymentQrAssetController.java](../src/main/java/org/hlrcs/controller/PaymentQrAssetController.java) | Backend Spring Boot | 1 | 0 | 1 | 0 | 2 |
| [F01393 src/main/java/org/hlrcs/controller/RoomBillingController.java](../src/main/java/org/hlrcs/controller/RoomBillingController.java) | Backend Spring Boot | 19 | 0 | 19 | 0 | 4 |
| [F01394 src/main/java/org/hlrcs/controller/RoomDepositController.java](../src/main/java/org/hlrcs/controller/RoomDepositController.java) | Backend Spring Boot | 20 | 0 | 18 | 0 | 7 |
| [F01403 src/main/java/org/hlrcs/controller/TenantBillingController.java](../src/main/java/org/hlrcs/controller/TenantBillingController.java) | Backend Spring Boot | 5 | 0 | 5 | 0 | 3 |
| [F01427 src/main/java/org/hlrcs/document/reconciliation/DocumentReconciliationEngine.java](../src/main/java/org/hlrcs/document/reconciliation/DocumentReconciliationEngine.java) | Backend Spring Boot | 8 | 0 | 0 | 3 | 1 |
| [F01460 src/main/java/org/hlrcs/dto/request/RoomBillingRequest.java](../src/main/java/org/hlrcs/dto/request/RoomBillingRequest.java) | Backend Spring Boot | 6 | 0 | 0 | 12 | 3 |
| [F01496 src/main/java/org/hlrcs/entity/Bank.java](../src/main/java/org/hlrcs/entity/Bank.java) | Backend Spring Boot | 0 | 0 | 0 | 4 | 0 |
| [F01497 src/main/java/org/hlrcs/entity/BankAccount.java](../src/main/java/org/hlrcs/entity/BankAccount.java) | Backend Spring Boot | 6 | 0 | 0 | 9 | 0 |
| [F01498 src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01510 src/main/java/org/hlrcs/entity/DepositEmailDelivery.java](../src/main/java/org/hlrcs/entity/DepositEmailDelivery.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01511 src/main/java/org/hlrcs/entity/DepositLog.java](../src/main/java/org/hlrcs/entity/DepositLog.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01512 src/main/java/org/hlrcs/entity/DepositTransactionLog.java](../src/main/java/org/hlrcs/entity/DepositTransactionLog.java) | Backend Spring Boot | 0 | 0 | 0 | 0 | 0 |
| [F01525 src/main/java/org/hlrcs/entity/InvoicePaymentSetting.java](../src/main/java/org/hlrcs/entity/InvoicePaymentSetting.java) | Backend Spring Boot | 5 | 0 | 0 | 3 | 0 |
| [F01526 src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java) | Backend Spring Boot | 1 | 0 | 0 | 3 | 1 |
| [F01531 src/main/java/org/hlrcs/entity/PaymentAuditLog.java](../src/main/java/org/hlrcs/entity/PaymentAuditLog.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01532 src/main/java/org/hlrcs/entity/PaymentQrAsset.java](../src/main/java/org/hlrcs/entity/PaymentQrAsset.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01538 src/main/java/org/hlrcs/entity/PropertyBillingConfig.java](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java) | Backend Spring Boot | 2 | 0 | 0 | 4 | 0 |
| [F01545 src/main/java/org/hlrcs/entity/PropertyPaymentSetting.java](../src/main/java/org/hlrcs/entity/PropertyPaymentSetting.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01560 src/main/java/org/hlrcs/entity/RoomBillPayment.java](../src/main/java/org/hlrcs/entity/RoomBillPayment.java) | Backend Spring Boot | 1 | 0 | 0 | 3 | 0 |
| [F01561 src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java) | Backend Spring Boot | 1 | 0 | 0 | 2 | 0 |
| [F01573 src/main/java/org/hlrcs/entity/SepayConnection.java](../src/main/java/org/hlrcs/entity/SepayConnection.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01611 src/main/java/org/hlrcs/payment/provider/BankConnectionProvider.java](../src/main/java/org/hlrcs/payment/provider/BankConnectionProvider.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 0 |
| [F01612 src/main/java/org/hlrcs/payment/provider/BankTransactionProvider.java](../src/main/java/org/hlrcs/payment/provider/BankTransactionProvider.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 0 |
| [F01613 src/main/java/org/hlrcs/payment/provider/PayOsClient.java](../src/main/java/org/hlrcs/payment/provider/PayOsClient.java) | Backend Spring Boot | 17 | 0 | 0 | 3 | 1 |
| [F01614 src/main/java/org/hlrcs/payment/provider/PaymentReconciliationService.java](../src/main/java/org/hlrcs/payment/provider/PaymentReconciliationService.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 0 |
| [F01615 src/main/java/org/hlrcs/payment/vietqr/DefaultVietQrGenerator.java](../src/main/java/org/hlrcs/payment/vietqr/DefaultVietQrGenerator.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 4 |
| [F01616 src/main/java/org/hlrcs/payment/vietqr/QrImageRenderer.java](../src/main/java/org/hlrcs/payment/vietqr/QrImageRenderer.java) | Backend Spring Boot | 4 | 0 | 0 | 5 | 0 |
| [F01617 src/main/java/org/hlrcs/payment/vietqr/UploadedQrImage.java](../src/main/java/org/hlrcs/payment/vietqr/UploadedQrImage.java) | Backend Spring Boot | 7 | 0 | 0 | 2 | 1 |
| [F01618 src/main/java/org/hlrcs/payment/vietqr/VietQrGenerator.java](../src/main/java/org/hlrcs/payment/vietqr/VietQrGenerator.java) | Backend Spring Boot | 2 | 0 | 0 | 2 | 0 |
| [F01619 src/main/java/org/hlrcs/payment/vietqr/VietQrPayloadGenerator.java](../src/main/java/org/hlrcs/payment/vietqr/VietQrPayloadGenerator.java) | Backend Spring Boot | 6 | 0 | 0 | 6 | 0 |
| [F01620 src/main/java/org/hlrcs/payment/vietqr/VietQrPayloadValidator.java](../src/main/java/org/hlrcs/payment/vietqr/VietQrPayloadValidator.java) | Backend Spring Boot | 2 | 0 | 0 | 4 | 0 |
| [F01621 src/main/java/org/hlrcs/repository/BankAccountRepository.java](../src/main/java/org/hlrcs/repository/BankAccountRepository.java) | Backend Spring Boot | 12 | 0 | 0 | 10 | 2 |
| [F01622 src/main/java/org/hlrcs/repository/BankReconciliationTransactionRepository.java](../src/main/java/org/hlrcs/repository/BankReconciliationTransactionRepository.java) | Backend Spring Boot | 4 | 0 | 0 | 1 | 1 |
| [F01623 src/main/java/org/hlrcs/repository/BankRepository.java](../src/main/java/org/hlrcs/repository/BankRepository.java) | Backend Spring Boot | 3 | 0 | 0 | 8 | 1 |
| [F01635 src/main/java/org/hlrcs/repository/DepositEmailDeliveryRepository.java](../src/main/java/org/hlrcs/repository/DepositEmailDeliveryRepository.java) | Backend Spring Boot | 4 | 0 | 0 | 1 | 1 |
| [F01636 src/main/java/org/hlrcs/repository/DepositLogRepository.java](../src/main/java/org/hlrcs/repository/DepositLogRepository.java) | Backend Spring Boot | 15 | 0 | 0 | 11 | 1 |
| [F01637 src/main/java/org/hlrcs/repository/DepositTransactionLogRepository.java](../src/main/java/org/hlrcs/repository/DepositTransactionLogRepository.java) | Backend Spring Boot | 0 | 0 | 0 | 0 | 0 |
| [F01650 src/main/java/org/hlrcs/repository/InvoicePaymentSettingRepository.java](../src/main/java/org/hlrcs/repository/InvoicePaymentSettingRepository.java) | Backend Spring Boot | 1 | 0 | 0 | 1 | 1 |
| [F01651 src/main/java/org/hlrcs/repository/InvoicePaymentSnapshotRepository.java](../src/main/java/org/hlrcs/repository/InvoicePaymentSnapshotRepository.java) | Backend Spring Boot | 10 | 0 | 0 | 12 | 1 |
| [F01655 src/main/java/org/hlrcs/repository/PaymentAuditLogRepository.java](../src/main/java/org/hlrcs/repository/PaymentAuditLogRepository.java) | Backend Spring Boot | 2 | 0 | 0 | 3 | 1 |
| [F01656 src/main/java/org/hlrcs/repository/PaymentQrAssetRepository.java](../src/main/java/org/hlrcs/repository/PaymentQrAssetRepository.java) | Backend Spring Boot | 1 | 0 | 0 | 1 | 1 |
| [F01661 src/main/java/org/hlrcs/repository/PropertyBillingConfigRepository.java](../src/main/java/org/hlrcs/repository/PropertyBillingConfigRepository.java) | Backend Spring Boot | 3 | 0 | 0 | 6 | 1 |
| [F01668 src/main/java/org/hlrcs/repository/PropertyPaymentSettingRepository.java](../src/main/java/org/hlrcs/repository/PropertyPaymentSettingRepository.java) | Backend Spring Boot | 6 | 0 | 0 | 3 | 1 |
| [F01682 src/main/java/org/hlrcs/repository/RoomBillPaymentProofRepository.java](../src/main/java/org/hlrcs/repository/RoomBillPaymentProofRepository.java) | Backend Spring Boot | 7 | 0 | 0 | 4 | 1 |
| [F01683 src/main/java/org/hlrcs/repository/RoomBillPaymentRepository.java](../src/main/java/org/hlrcs/repository/RoomBillPaymentRepository.java) | Backend Spring Boot | 4 | 0 | 0 | 3 | 1 |
| [F01694 src/main/java/org/hlrcs/repository/SepayConnectionRepository.java](../src/main/java/org/hlrcs/repository/SepayConnectionRepository.java) | Backend Spring Boot | 5 | 0 | 0 | 3 | 1 |
| [F01720 src/main/java/org/hlrcs/seed/BillingTestDataRunner.java](../src/main/java/org/hlrcs/seed/BillingTestDataRunner.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 1 |
| [F01721 src/main/java/org/hlrcs/seed/BillingTestDataService.java](../src/main/java/org/hlrcs/seed/BillingTestDataService.java) | Backend Spring Boot | 25 | 0 | 0 | 2 | 17 |
| [F01729 src/main/java/org/hlrcs/service/BankAccountService.java](../src/main/java/org/hlrcs/service/BankAccountService.java) | Backend Spring Boot | 28 | 0 | 0 | 3 | 19 |
| [F01730 src/main/java/org/hlrcs/service/BankDirectoryService.java](../src/main/java/org/hlrcs/service/BankDirectoryService.java) | Backend Spring Boot | 11 | 0 | 0 | 3 | 5 |
| [F01731 src/main/java/org/hlrcs/service/BillingEmailService.java](../src/main/java/org/hlrcs/service/BillingEmailService.java) | Backend Spring Boot | 59 | 0 | 0 | 6 | 5 |
| [F01763 src/main/java/org/hlrcs/service/DepositExpiryJob.java](../src/main/java/org/hlrcs/service/DepositExpiryJob.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 2 |
| [F01764 src/main/java/org/hlrcs/service/DepositStreams.java](../src/main/java/org/hlrcs/service/DepositStreams.java) | Backend Spring Boot | 2 | 0 | 0 | 1 | 0 |
| [F01786 src/main/java/org/hlrcs/service/InvoicePaymentService.java](../src/main/java/org/hlrcs/service/InvoicePaymentService.java) | Backend Spring Boot | 15 | 0 | 0 | 2 | 19 |
| [F01787 src/main/java/org/hlrcs/service/InvoicePaymentSettingsService.java](../src/main/java/org/hlrcs/service/InvoicePaymentSettingsService.java) | Backend Spring Boot | 8 | 0 | 0 | 5 | 6 |
| [F01788 src/main/java/org/hlrcs/service/InvoicePaymentSnapshotService.java](../src/main/java/org/hlrcs/service/InvoicePaymentSnapshotService.java) | Backend Spring Boot | 2 | 0 | 0 | 3 | 7 |
| [F01789 src/main/java/org/hlrcs/service/InvoiceTransferContentService.java](../src/main/java/org/hlrcs/service/InvoiceTransferContentService.java) | Backend Spring Boot | 17 | 0 | 0 | 5 | 11 |
| [F01800 src/main/java/org/hlrcs/service/PaymentAccountResolver.java](../src/main/java/org/hlrcs/service/PaymentAccountResolver.java) | Backend Spring Boot | 7 | 0 | 0 | 8 | 7 |
| [F01801 src/main/java/org/hlrcs/service/PaymentAuditService.java](../src/main/java/org/hlrcs/service/PaymentAuditService.java) | Backend Spring Boot | 3 | 0 | 0 | 9 | 3 |
| [F01802 src/main/java/org/hlrcs/service/PaymentCodeGenerator.java](../src/main/java/org/hlrcs/service/PaymentCodeGenerator.java) | Backend Spring Boot | 4 | 0 | 0 | 2 | 3 |
| [F01803 src/main/java/org/hlrcs/service/PaymentQrAssetService.java](../src/main/java/org/hlrcs/service/PaymentQrAssetService.java) | Backend Spring Boot | 19 | 0 | 0 | 7 | 12 |
| [F01807 src/main/java/org/hlrcs/service/PropertyBillingConfigService.java](../src/main/java/org/hlrcs/service/PropertyBillingConfigService.java) | Backend Spring Boot | 19 | 0 | 0 | 5 | 22 |
| [F01814 src/main/java/org/hlrcs/service/PropertyPaymentSettingsService.java](../src/main/java/org/hlrcs/service/PropertyPaymentSettingsService.java) | Backend Spring Boot | 7 | 0 | 0 | 1 | 12 |
| [F01835 src/main/java/org/hlrcs/service/RoomBillingService.java](../src/main/java/org/hlrcs/service/RoomBillingService.java) | Backend Spring Boot | 71 | 0 | 0 | 4 | 29 |
| [F01836 src/main/java/org/hlrcs/service/RoomDepositReservations.java](../src/main/java/org/hlrcs/service/RoomDepositReservations.java) | Backend Spring Boot | 3 | 0 | 0 | 3 | 6 |
| [F01837 src/main/java/org/hlrcs/service/RoomDepositService.java](../src/main/java/org/hlrcs/service/RoomDepositService.java) | Backend Spring Boot | 25 | 0 | 0 | 5 | 17 |
| [F01848 src/main/java/org/hlrcs/service/SepayBillingAccountBridge.java](../src/main/java/org/hlrcs/service/SepayBillingAccountBridge.java) | Backend Spring Boot | 4 | 0 | 0 | 3 | 10 |
| [F01849 src/main/java/org/hlrcs/service/SepayDepositSyncService.java](../src/main/java/org/hlrcs/service/SepayDepositSyncService.java) | Backend Spring Boot | 2 | 0 | 0 | 1 | 8 |
| [F01850 src/main/java/org/hlrcs/service/SepayLinkService.java](../src/main/java/org/hlrcs/service/SepayLinkService.java) | Backend Spring Boot | 32 | 0 | 0 | 4 | 10 |
| [F01866 src/main/java/org/hlrcs/service/TenantBillingService.java](../src/main/java/org/hlrcs/service/TenantBillingService.java) | Backend Spring Boot | 13 | 0 | 0 | 4 | 13 |
| [F01870 src/main/java/org/hlrcs/service/VietQrService.java](../src/main/java/org/hlrcs/service/VietQrService.java) | Backend Spring Boot | 7 | 0 | 0 | 2 | 3 |
| [F01888 src/test/java/org/hlrcs/BillingDispatchAndTenantPortalTests.java](../src/test/java/org/hlrcs/BillingDispatchAndTenantPortalTests.java) | Kiểm thử | 3 | 0 | 0 | 0 | 4 |
| [F01889 src/test/java/org/hlrcs/BillingSeedAndEmailAllowlistTests.java](../src/test/java/org/hlrcs/BillingSeedAndEmailAllowlistTests.java) | Kiểm thử | 5 | 0 | 0 | 0 | 5 |
| [F01890 src/test/java/org/hlrcs/BillingSettingsAndWebhookTests.java](../src/test/java/org/hlrcs/BillingSettingsAndWebhookTests.java) | Kiểm thử | 4 | 0 | 0 | 0 | 3 |
| [F01906 src/test/java/org/hlrcs/DepositOutcomeTests.java](../src/test/java/org/hlrcs/DepositOutcomeTests.java) | Kiểm thử | 18 | 0 | 0 | 0 | 8 |
| [F01908 src/test/java/org/hlrcs/DynamicVietQrAndEmailRedesignTests.java](../src/test/java/org/hlrcs/DynamicVietQrAndEmailRedesignTests.java) | Kiểm thử | 24 | 0 | 0 | 0 | 17 |
| [F01915 src/test/java/org/hlrcs/InvoiceAndDebtRedesignE2ETests.java](../src/test/java/org/hlrcs/InvoiceAndDebtRedesignE2ETests.java) | Kiểm thử | 14 | 0 | 0 | 0 | 7 |
| [F01917 src/test/java/org/hlrcs/ManualPaymentConfirmationE2ETests.java](../src/test/java/org/hlrcs/ManualPaymentConfirmationE2ETests.java) | Kiểm thử | 11 | 0 | 0 | 0 | 10 |
| [F01919 src/test/java/org/hlrcs/MultiMonthPrepaidBillingE2ETests.java](../src/test/java/org/hlrcs/MultiMonthPrepaidBillingE2ETests.java) | Kiểm thử | 11 | 0 | 0 | 0 | 5 |
| [F01922 src/test/java/org/hlrcs/PaymentSettingsAndVietQrTests.java](../src/test/java/org/hlrcs/PaymentSettingsAndVietQrTests.java) | Kiểm thử | 7 | 0 | 0 | 0 | 9 |
| [F01932 src/test/java/org/hlrcs/RoomBillingTests.java](../src/test/java/org/hlrcs/RoomBillingTests.java) | Kiểm thử | 3 | 0 | 0 | 0 | 1 |
| [F01934 src/test/java/org/hlrcs/SeparatedInvoicesE2ETests.java](../src/test/java/org/hlrcs/SeparatedInvoicesE2ETests.java) | Kiểm thử | 11 | 0 | 0 | 0 | 6 |
| [F01938 src/test/java/org/hlrcs/TenantBillingRedesignE2ETests.java](../src/test/java/org/hlrcs/TenantBillingRedesignE2ETests.java) | Kiểm thử | 9 | 0 | 0 | 0 | 10 |
| [F01939 src/test/java/org/hlrcs/UnifiedPropertyPaymentAccountTests.java](../src/test/java/org/hlrcs/UnifiedPropertyPaymentAccountTests.java) | Kiểm thử | 8 | 0 | 0 | 0 | 9 |
| [F01946 src/test/java/org/hlrcs/payment/provider/PayOsClientTests.java](../src/test/java/org/hlrcs/payment/provider/PayOsClientTests.java) | Kiểm thử | 2 | 0 | 0 | 0 | 2 |

## M03 · Hợp đồng, thuê phòng và định danh

| ID và nguồn | Phạm vi | Hàm | UI | API Spring | Tham chiếu đến | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [F00004 docs/migrations/2026-11-27-contract-initial-electricity-reading.sql](../docs/migrations/2026-11-27-contract-initial-electricity-reading.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F00005 document-ai-service/Dockerfile](../document-ai-service/Dockerfile) | Dịch vụ xử lý tài liệu | 0 | 0 | 0 | 0 | 0 |
| [F00006 document-ai-service/app/__init__.py](../document-ai-service/app/__init__.py) | Dịch vụ xử lý tài liệu | 0 | 0 | 0 | 0 | 0 |
| [F00007 document-ai-service/app/api/__init__.py](../document-ai-service/app/api/__init__.py) | Dịch vụ xử lý tài liệu | 0 | 0 | 0 | 0 | 0 |
| [F00008 document-ai-service/app/api/routes.py](../document-ai-service/app/api/routes.py) | Dịch vụ xử lý tài liệu | 9 | 0 | 0 | 1 | 7 |
| [F00009 document-ai-service/app/core/__init__.py](../document-ai-service/app/core/__init__.py) | Dịch vụ xử lý tài liệu | 0 | 0 | 0 | 0 | 0 |
| [F00010 document-ai-service/app/core/config.py](../document-ai-service/app/core/config.py) | Dịch vụ xử lý tài liệu | 0 | 0 | 0 | 5 | 0 |
| [F00011 document-ai-service/app/layout/__init__.py](../document-ai-service/app/layout/__init__.py) | Dịch vụ xử lý tài liệu | 0 | 0 | 0 | 0 | 0 |
| [F00012 document-ai-service/app/layout/analyzer.py](../document-ai-service/app/layout/analyzer.py) | Dịch vụ xử lý tài liệu | 5 | 0 | 0 | 2 | 0 |
| [F00013 document-ai-service/app/main.py](../document-ai-service/app/main.py) | Dịch vụ xử lý tài liệu | 1 | 0 | 0 | 1 | 3 |
| [F00014 document-ai-service/app/ocr/__init__.py](../document-ai-service/app/ocr/__init__.py) | Dịch vụ xử lý tài liệu | 0 | 0 | 0 | 0 | 0 |
| [F00015 document-ai-service/app/ocr/engine.py](../document-ai-service/app/ocr/engine.py) | Dịch vụ xử lý tài liệu | 7 | 0 | 0 | 3 | 1 |
| [F00016 document-ai-service/app/preprocessing/__init__.py](../document-ai-service/app/preprocessing/__init__.py) | Dịch vụ xử lý tài liệu | 0 | 0 | 0 | 0 | 0 |
| [F00017 document-ai-service/app/preprocessing/pipeline.py](../document-ai-service/app/preprocessing/pipeline.py) | Dịch vụ xử lý tài liệu | 9 | 0 | 0 | 2 | 0 |
| [F00018 document-ai-service/app/quality/__init__.py](../document-ai-service/app/quality/__init__.py) | Dịch vụ xử lý tài liệu | 0 | 0 | 0 | 0 | 0 |
| [F00019 document-ai-service/app/quality/checker.py](../document-ai-service/app/quality/checker.py) | Dịch vụ xử lý tài liệu | 2 | 0 | 0 | 2 | 1 |
| [F00022 document-ai-service/app/schemas/__init__.py](../document-ai-service/app/schemas/__init__.py) | Dịch vụ xử lý tài liệu | 0 | 0 | 0 | 0 | 0 |
| [F00023 document-ai-service/app/schemas/document_schemas.py](../document-ai-service/app/schemas/document_schemas.py) | Dịch vụ xử lý tài liệu | 0 | 0 | 0 | 1 | 0 |
| [F00024 document-ai-service/app/tests/test_pipeline.py](../document-ai-service/app/tests/test_pipeline.py) | Kiểm thử | 7 | 0 | 0 | 0 | 7 |
| [F00025 document-ai-service/docker-compose.document-ai.yml](../document-ai-service/docker-compose.document-ai.yml) | Dịch vụ xử lý tài liệu | 0 | 0 | 0 | 0 | 0 |
| [F00099 frontend/scripts/check-rental-contracts.cjs](../frontend/scripts/check-rental-contracts.cjs) | Cấu hình và vận hành | 6 | 0 | 0 | 0 | 0 |
| [F00171 frontend/src/components/ContractSigningForm.jsx](../frontend/src/components/ContractSigningForm.jsx) | Web React | 7 | 5 | 0 | 3 | 1 |
| [F00173 frontend/src/components/ExternalContractWizard.jsx](../frontend/src/components/ExternalContractWizard.jsx) | Web React | 26 | 58 | 0 | 1 | 5 |
| [F00216 frontend/src/components/RentalContractEditor.jsx](../frontend/src/components/RentalContractEditor.jsx) | Web React | 22 | 42 | 0 | 1 | 6 |
| [F00217 frontend/src/components/RentalContractPreview.jsx](../frontend/src/components/RentalContractPreview.jsx) | Web React | 9 | 3 | 0 | 4 | 3 |
| [F00218 frontend/src/components/RentalContractScanPanel.jsx](../frontend/src/components/RentalContractScanPanel.jsx) | Web React | 22 | 40 | 0 | 1 | 3 |
| [F00223 frontend/src/components/RoomContractsPanel.jsx](../frontend/src/components/RoomContractsPanel.jsx) | Web React | 12 | 30 | 0 | 3 | 11 |
| [F00231 frontend/src/components/RoomTenancyPanel.jsx](../frontend/src/components/RoomTenancyPanel.jsx) | Web React | 18 | 21 | 0 | 1 | 8 |
| [F00264 frontend/src/components/TenantIdentityUpload.jsx](../frontend/src/components/TenantIdentityUpload.jsx) | Web React | 5 | 6 | 0 | 1 | 4 |
| [F00439 frontend/src/content/legal-documents.js](../frontend/src/content/legal-documents.js) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00465 frontend/src/pages/ContractSigningPage.jsx](../frontend/src/pages/ContractSigningPage.jsx) | Web React | 3 | 8 | 0 | 1 | 7 |
| [F00565 frontend/src/services/document-intelligence.js](../frontend/src/services/document-intelligence.js) | Web React | 7 | 0 | 0 | 2 | 1 |
| [F00598 frontend/src/services/rental-contract-pdf.js](../frontend/src/services/rental-contract-pdf.js) | Web React | 8 | 0 | 0 | 2 | 0 |
| [F00599 frontend/src/services/rental-contract-scan.js](../frontend/src/services/rental-contract-scan.js) | Web React | 20 | 0 | 0 | 4 | 1 |
| [F00600 frontend/src/services/rental-contracts.js](../frontend/src/services/rental-contracts.js) | Web React | 74 | 0 | 0 | 13 | 3 |
| [F00755 frontend/src/styles/rental-contracts.css](../frontend/src/styles/rental-contracts.css) | Web React | 0 | 0 | 0 | 3 | 0 |
| [F00756 frontend/src/styles/rental-detail.css](../frontend/src/styles/rental-detail.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00766 frontend/src/styles/room-status-contract-modal.css](../frontend/src/styles/room-status-contract-modal.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00767 frontend/src/styles/room-tenancy.css](../frontend/src/styles/room-tenancy.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00813 frontend/src/styles/verification-identity-documents.css](../frontend/src/styles/verification-identity-documents.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00883 frontend/tests/rental-contract-scan.test.js](../frontend/tests/rental-contract-scan.test.js) | Kiểm thử | 4 | 0 | 0 | 0 | 2 |
| [F00884 frontend/tests/rental-contracts.test.js](../frontend/tests/rental-contracts.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 2 |
| [F00890 frontend/tests/room-status-contract-modal.test.js](../frontend/tests/room-status-contract-modal.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00969 mobile/src/app/host/contract-create.tsx](../mobile/src/app/host/contract-create.tsx) | Mobile Expo | 14 | 26 | 0 | 0 | 17 |
| [F00970 mobile/src/app/host/contract-sign.tsx](../mobile/src/app/host/contract-sign.tsx) | Mobile Expo | 8 | 13 | 0 | 0 | 13 |
| [F00971 mobile/src/app/host/contract.tsx](../mobile/src/app/host/contract.tsx) | Mobile Expo | 11 | 26 | 0 | 0 | 14 |
| [F01043 mobile/src/components/host/contract-document-viewer.tsx](../mobile/src/components/host/contract-document-viewer.tsx) | Mobile Expo | 3 | 10 | 0 | 2 | 4 |
| [F01044 mobile/src/components/host/contract-document-viewer.web.tsx](../mobile/src/components/host/contract-document-viewer.web.tsx) | Mobile Expo | 3 | 4 | 0 | 0 | 3 |
| [F01045 mobile/src/components/host/contract-scan-sheet.tsx](../mobile/src/components/host/contract-scan-sheet.tsx) | Mobile Expo | 8 | 14 | 0 | 1 | 8 |
| [F01046 mobile/src/components/host/contract-sheets.tsx](../mobile/src/components/host/contract-sheets.tsx) | Mobile Expo | 8 | 27 | 0 | 3 | 8 |
| [F01047 mobile/src/components/host/contract-wizard-steps.tsx](../mobile/src/components/host/contract-wizard-steps.tsx) | Mobile Expo | 10 | 53 | 0 | 1 | 11 |
| [F01076 mobile/src/components/host/room-tenancy-panel.tsx](../mobile/src/components/host/room-tenancy-panel.tsx) | Mobile Expo | 3 | 20 | 0 | 1 | 7 |
| [F01077 mobile/src/components/host/room-tenancy-sheets.tsx](../mobile/src/components/host/room-tenancy-sheets.tsx) | Mobile Expo | 16 | 48 | 0 | 1 | 13 |
| [F01145 mobile/src/services/contract-scan-upload.ts](../mobile/src/services/contract-scan-upload.ts) | Mobile Expo | 5 | 0 | 0 | 3 | 4 |
| [F01146 mobile/src/services/contract-scan-upload.web.ts](../mobile/src/services/contract-scan-upload.web.ts) | Mobile Expo | 4 | 0 | 0 | 0 | 5 |
| [F01147 mobile/src/services/contract-wizard-draft.ts](../mobile/src/services/contract-wizard-draft.ts) | Mobile Expo | 4 | 0 | 0 | 1 | 0 |
| [F01148 mobile/src/services/contract-wizard-draft.web.ts](../mobile/src/services/contract-wizard-draft.web.ts) | Mobile Expo | 4 | 0 | 0 | 0 | 0 |
| [F01149 mobile/src/services/contract-wizard.ts](../mobile/src/services/contract-wizard.ts) | Mobile Expo | 19 | 0 | 0 | 9 | 4 |
| [F01185 mobile/src/services/rental-contract-export.ts](../mobile/src/services/rental-contract-export.ts) | Mobile Expo | 4 | 0 | 0 | 1 | 2 |
| [F01186 mobile/src/services/rental-contract-export.web.ts](../mobile/src/services/rental-contract-export.web.ts) | Mobile Expo | 2 | 0 | 0 | 0 | 2 |
| [F01187 mobile/src/services/rental-contracts.ts](../mobile/src/services/rental-contracts.ts) | Mobile Expo | 31 | 0 | 0 | 16 | 1 |
| [F01199 mobile/src/services/room-tenancy.ts](../mobile/src/services/room-tenancy.ts) | Mobile Expo | 18 | 0 | 0 | 7 | 2 |
| [F01227 mobile/tests/rental-contracts.test.ts](../mobile/tests/rental-contracts.test.ts) | Kiểm thử | 5 | 0 | 0 | 0 | 0 |
| [F01236 mobile/tests/tenancy-contract-flow.test.ts](../mobile/tests/tenancy-contract-flow.test.ts) | Kiểm thử | 8 | 0 | 0 | 0 | 0 |
| [F01277 sql/migrations/20261121_rental_contract_signatures.sql](../sql/migrations/20261121_rental_contract_signatures.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01282 sql/migrations/20261126_rental_contract_signing_issue_time.sql](../sql/migrations/20261126_rental_contract_signing_issue_time.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01283 sql/migrations/20261126_rental_contract_signing_otp.sql](../sql/migrations/20261126_rental_contract_signing_otp.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01284 sql/migrations/20261127_document_intelligence.sql](../sql/migrations/20261127_document_intelligence.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01292 sql/migrations/20261129_rental_contract_signing_email.sql](../sql/migrations/20261129_rental_contract_signing_email.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01296 sql/migrations/20261129_service_identity_documents.sql](../sql/migrations/20261129_service_identity_documents.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01297 sql/migrations/20261129_sheet_management_contracts.sql](../sql/migrations/20261129_sheet_management_contracts.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01317 sql/rental-contracts.sql](../sql/rental-contracts.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01324 sql/upgrade-document-metadata.sql](../sql/upgrade-document-metadata.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01330 src/main/java/org/hlrcs/configuration/DocumentMetadataSchema.java](../src/main/java/org/hlrcs/configuration/DocumentMetadataSchema.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 1 |
| [F01391 src/main/java/org/hlrcs/controller/RentalContractController.java](../src/main/java/org/hlrcs/controller/RentalContractController.java) | Backend Spring Boot | 19 | 0 | 19 | 0 | 6 |
| [F01392 src/main/java/org/hlrcs/controller/RentalContractSigningController.java](../src/main/java/org/hlrcs/controller/RentalContractSigningController.java) | Backend Spring Boot | 4 | 0 | 3 | 0 | 3 |
| [F01409 src/main/java/org/hlrcs/document/client/DocumentAiServiceClient.java](../src/main/java/org/hlrcs/document/client/DocumentAiServiceClient.java) | Backend Spring Boot | 10 | 0 | 0 | 4 | 1 |
| [F01410 src/main/java/org/hlrcs/document/config/DocumentAiProperties.java](../src/main/java/org/hlrcs/document/config/DocumentAiProperties.java) | Backend Spring Boot | 1 | 0 | 0 | 8 | 0 |
| [F01411 src/main/java/org/hlrcs/document/controller/ContractIntelligenceController.java](../src/main/java/org/hlrcs/document/controller/ContractIntelligenceController.java) | Backend Spring Boot | 7 | 0 | 7 | 0 | 2 |
| [F01412 src/main/java/org/hlrcs/document/controller/DocumentIntelligenceController.java](../src/main/java/org/hlrcs/document/controller/DocumentIntelligenceController.java) | Backend Spring Boot | 7 | 0 | 7 | 0 | 3 |
| [F01413 src/main/java/org/hlrcs/document/controller/IdentityCardScanController.java](../src/main/java/org/hlrcs/document/controller/IdentityCardScanController.java) | Backend Spring Boot | 2 | 0 | 2 | 0 | 4 |
| [F01414 src/main/java/org/hlrcs/document/dto/DocumentDtos.java](../src/main/java/org/hlrcs/document/dto/DocumentDtos.java) | Backend Spring Boot | 1 | 0 | 0 | 7 | 0 |
| [F01415 src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java](../src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01416 src/main/java/org/hlrcs/document/entity/ContractTemplateAsset.java](../src/main/java/org/hlrcs/document/entity/ContractTemplateAsset.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01417 src/main/java/org/hlrcs/document/entity/ContractTemplateVersion.java](../src/main/java/org/hlrcs/document/entity/ContractTemplateVersion.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01418 src/main/java/org/hlrcs/document/entity/DocumentAuditLog.java](../src/main/java/org/hlrcs/document/entity/DocumentAuditLog.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01419 src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 1 |
| [F01420 src/main/java/org/hlrcs/document/entity/DocumentRecord.java](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01421 src/main/java/org/hlrcs/document/extraction/DocumentPrompts.java](../src/main/java/org/hlrcs/document/extraction/DocumentPrompts.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 0 |
| [F01422 src/main/java/org/hlrcs/document/extraction/DocumentSchemaValidator.java](../src/main/java/org/hlrcs/document/extraction/DocumentSchemaValidator.java) | Backend Spring Boot | 6 | 0 | 0 | 1 | 1 |
| [F01423 src/main/java/org/hlrcs/document/extraction/DocxContractReader.java](../src/main/java/org/hlrcs/document/extraction/DocxContractReader.java) | Backend Spring Boot | 3 | 0 | 0 | 4 | 1 |
| [F01424 src/main/java/org/hlrcs/document/generator/ContractPdfExportService.java](../src/main/java/org/hlrcs/document/generator/ContractPdfExportService.java) | Backend Spring Boot | 10 | 0 | 0 | 2 | 4 |
| [F01425 src/main/java/org/hlrcs/document/orchestration/DocumentProcessingOrchestrator.java](../src/main/java/org/hlrcs/document/orchestration/DocumentProcessingOrchestrator.java) | Backend Spring Boot | 46 | 0 | 0 | 3 | 26 |
| [F01426 src/main/java/org/hlrcs/document/quality/DocumentImageQualityChecker.java](../src/main/java/org/hlrcs/document/quality/DocumentImageQualityChecker.java) | Backend Spring Boot | 3 | 0 | 0 | 2 | 2 |
| [F01428 src/main/java/org/hlrcs/document/repository/ContractDocumentVersionRepository.java](../src/main/java/org/hlrcs/document/repository/ContractDocumentVersionRepository.java) | Backend Spring Boot | 3 | 0 | 0 | 1 | 1 |
| [F01429 src/main/java/org/hlrcs/document/repository/ContractTemplateAssetRepository.java](../src/main/java/org/hlrcs/document/repository/ContractTemplateAssetRepository.java) | Backend Spring Boot | 2 | 0 | 0 | 1 | 1 |
| [F01430 src/main/java/org/hlrcs/document/repository/ContractTemplateVersionRepository.java](../src/main/java/org/hlrcs/document/repository/ContractTemplateVersionRepository.java) | Backend Spring Boot | 2 | 0 | 0 | 1 | 1 |
| [F01431 src/main/java/org/hlrcs/document/repository/DocumentAuditLogRepository.java](../src/main/java/org/hlrcs/document/repository/DocumentAuditLogRepository.java) | Backend Spring Boot | 1 | 0 | 0 | 1 | 1 |
| [F01432 src/main/java/org/hlrcs/document/repository/DocumentProcessingJobRepository.java](../src/main/java/org/hlrcs/document/repository/DocumentProcessingJobRepository.java) | Backend Spring Boot | 4 | 0 | 0 | 1 | 1 |
| [F01433 src/main/java/org/hlrcs/document/repository/DocumentRecordRepository.java](../src/main/java/org/hlrcs/document/repository/DocumentRecordRepository.java) | Backend Spring Boot | 2 | 0 | 0 | 1 | 1 |
| [F01434 src/main/java/org/hlrcs/document/service/DocumentAuditService.java](../src/main/java/org/hlrcs/document/service/DocumentAuditService.java) | Backend Spring Boot | 1 | 0 | 0 | 1 | 3 |
| [F01435 src/main/java/org/hlrcs/document/service/PiiMasker.java](../src/main/java/org/hlrcs/document/service/PiiMasker.java) | Backend Spring Boot | 5 | 0 | 0 | 1 | 0 |
| [F01436 src/main/java/org/hlrcs/document/storage/DocumentObjectStorage.java](../src/main/java/org/hlrcs/document/storage/DocumentObjectStorage.java) | Backend Spring Boot | 4 | 0 | 0 | 1 | 0 |
| [F01437 src/main/java/org/hlrcs/document/storage/LocalPrivateObjectStorage.java](../src/main/java/org/hlrcs/document/storage/LocalPrivateObjectStorage.java) | Backend Spring Boot | 8 | 0 | 0 | 1 | 3 |
| [F01438 src/main/java/org/hlrcs/document/template/ContractTemplateEngine.java](../src/main/java/org/hlrcs/document/template/ContractTemplateEngine.java) | Backend Spring Boot | 17 | 0 | 0 | 2 | 1 |
| [F01439 src/main/java/org/hlrcs/document/validation/DocumentBusinessValidator.java](../src/main/java/org/hlrcs/document/validation/DocumentBusinessValidator.java) | Backend Spring Boot | 8 | 0 | 0 | 3 | 3 |
| [F01449 src/main/java/org/hlrcs/dto/request/ExternalContractRequest.java](../src/main/java/org/hlrcs/dto/request/ExternalContractRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01457 src/main/java/org/hlrcs/dto/request/RentalContractRequest.java](../src/main/java/org/hlrcs/dto/request/RentalContractRequest.java) | Backend Spring Boot | 3 | 0 | 0 | 10 | 0 |
| [F01458 src/main/java/org/hlrcs/dto/request/RentalContractSignatureRequest.java](../src/main/java/org/hlrcs/dto/request/RentalContractSignatureRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01466 src/main/java/org/hlrcs/dto/request/RoomTenancyRequest.java](../src/main/java/org/hlrcs/dto/request/RoomTenancyRequest.java) | Backend Spring Boot | 2 | 0 | 0 | 3 | 0 |
| [F01539 src/main/java/org/hlrcs/entity/PropertyDocument.java](../src/main/java/org/hlrcs/entity/PropertyDocument.java) | Backend Spring Boot | 1 | 0 | 0 | 3 | 0 |
| [F01553 src/main/java/org/hlrcs/entity/RentalContract.java](../src/main/java/org/hlrcs/entity/RentalContract.java) | Backend Spring Boot | 1 | 0 | 0 | 8 | 1 |
| [F01554 src/main/java/org/hlrcs/entity/RentalContractDocument.java](../src/main/java/org/hlrcs/entity/RentalContractDocument.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01562 src/main/java/org/hlrcs/entity/RoomOccupant.java](../src/main/java/org/hlrcs/entity/RoomOccupant.java) | Backend Spring Boot | 0 | 0 | 0 | 0 | 0 |
| [F01564 src/main/java/org/hlrcs/entity/RoomTenancy.java](../src/main/java/org/hlrcs/entity/RoomTenancy.java) | Backend Spring Boot | 1 | 0 | 0 | 8 | 0 |
| [F01578 src/main/java/org/hlrcs/entity/ServiceDocument.java](../src/main/java/org/hlrcs/entity/ServiceDocument.java) | Backend Spring Boot | 0 | 0 | 0 | 5 | 0 |
| [F01595 src/main/java/org/hlrcs/entity/enums/ContractSource.java](../src/main/java/org/hlrcs/entity/enums/ContractSource.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01662 src/main/java/org/hlrcs/repository/PropertyDocumentRepository.java](../src/main/java/org/hlrcs/repository/PropertyDocumentRepository.java) | Backend Spring Boot | 12 | 0 | 0 | 10 | 1 |
| [F01677 src/main/java/org/hlrcs/repository/RentalContractDocumentRepository.java](../src/main/java/org/hlrcs/repository/RentalContractDocumentRepository.java) | Backend Spring Boot | 4 | 0 | 0 | 0 | 1 |
| [F01678 src/main/java/org/hlrcs/repository/RentalContractRepository.java](../src/main/java/org/hlrcs/repository/RentalContractRepository.java) | Backend Spring Boot | 26 | 0 | 0 | 17 | 1 |
| [F01687 src/main/java/org/hlrcs/repository/RoomTenancyRepository.java](../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java) | Backend Spring Boot | 7 | 0 | 0 | 15 | 1 |
| [F01698 src/main/java/org/hlrcs/repository/ServiceDocumentRepository.java](../src/main/java/org/hlrcs/repository/ServiceDocumentRepository.java) | Backend Spring Boot | 2 | 0 | 0 | 4 | 1 |
| [F01733 src/main/java/org/hlrcs/service/CitizenIdentityQr.java](../src/main/java/org/hlrcs/service/CitizenIdentityQr.java) | Backend Spring Boot | 12 | 0 | 0 | 2 | 1 |
| [F01758 src/main/java/org/hlrcs/service/ContractPdfCompiler.java](../src/main/java/org/hlrcs/service/ContractPdfCompiler.java) | Backend Spring Boot | 4 | 0 | 0 | 0 | 1 |
| [F01759 src/main/java/org/hlrcs/service/ContractSigningEmail.java](../src/main/java/org/hlrcs/service/ContractSigningEmail.java) | Backend Spring Boot | 1 | 0 | 0 | 1 | 2 |
| [F01760 src/main/java/org/hlrcs/service/ContractSigningOtp.java](../src/main/java/org/hlrcs/service/ContractSigningOtp.java) | Backend Spring Boot | 17 | 0 | 0 | 1 | 3 |
| [F01761 src/main/java/org/hlrcs/service/ContractVisionGateway.java](../src/main/java/org/hlrcs/service/ContractVisionGateway.java) | Backend Spring Boot | 13 | 0 | 0 | 4 | 0 |
| [F01767 src/main/java/org/hlrcs/service/ExternalContractOcrParser.java](../src/main/java/org/hlrcs/service/ExternalContractOcrParser.java) | Backend Spring Boot | 18 | 0 | 0 | 3 | 0 |
| [F01833 src/main/java/org/hlrcs/service/RentalContractScanService.java](../src/main/java/org/hlrcs/service/RentalContractScanService.java) | Backend Spring Boot | 52 | 0 | 0 | 2 | 7 |
| [F01834 src/main/java/org/hlrcs/service/RentalContractService.java](../src/main/java/org/hlrcs/service/RentalContractService.java) | Backend Spring Boot | 62 | 0 | 0 | 7 | 23 |
| [F01845 src/main/java/org/hlrcs/service/RoomTenancyService.java](../src/main/java/org/hlrcs/service/RoomTenancyService.java) | Backend Spring Boot | 36 | 0 | 0 | 8 | 14 |
| [F01867 src/main/java/org/hlrcs/service/TenantIdentityVlm.java](../src/main/java/org/hlrcs/service/TenantIdentityVlm.java) | Backend Spring Boot | 28 | 0 | 0 | 4 | 3 |
| [F01905 src/test/java/org/hlrcs/ContractHandoverElectricitySyncTests.java](../src/test/java/org/hlrcs/ContractHandoverElectricitySyncTests.java) | Kiểm thử | 10 | 0 | 0 | 0 | 4 |
| [F01916 src/test/java/org/hlrcs/MandatoryContractWorkflowTests.java](../src/test/java/org/hlrcs/MandatoryContractWorkflowTests.java) | Kiểm thử | 13 | 0 | 0 | 0 | 4 |
| [F01930 src/test/java/org/hlrcs/RentalContractLocalSigningTests.java](../src/test/java/org/hlrcs/RentalContractLocalSigningTests.java) | Kiểm thử | 4 | 0 | 0 | 0 | 8 |
| [F01931 src/test/java/org/hlrcs/RentalContractTests.java](../src/test/java/org/hlrcs/RentalContractTests.java) | Kiểm thử | 34 | 0 | 0 | 0 | 4 |
| [F01943 src/test/java/org/hlrcs/document/DocumentIntelligenceApiTests.java](../src/test/java/org/hlrcs/document/DocumentIntelligenceApiTests.java) | Kiểm thử | 11 | 0 | 0 | 0 | 7 |
| [F01944 src/test/java/org/hlrcs/document/DocumentIntelligenceBenchmarkTest.java](../src/test/java/org/hlrcs/document/DocumentIntelligenceBenchmarkTest.java) | Kiểm thử | 6 | 0 | 0 | 0 | 7 |
| [F01945 src/test/java/org/hlrcs/document/DocumentIntelligenceUnitTests.java](../src/test/java/org/hlrcs/document/DocumentIntelligenceUnitTests.java) | Kiểm thử | 7 | 0 | 0 | 0 | 11 |
| [F01985 src/test/java/org/hlrcs/service/RentalContractScanTests.java](../src/test/java/org/hlrcs/service/RentalContractScanTests.java) | Kiểm thử | 11 | 0 | 0 | 0 | 6 |
| [F01995 src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java](../src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java) | Kiểm thử | 24 | 0 | 0 | 0 | 3 |

## M04 · Khởi chạy, giao diện chung và kiểm thử

| ID và nguồn | Phạm vi | Hàm | UI | API Spring | Tham chiếu đến | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [F00026 frontend/index.html](../frontend/index.html) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00028 frontend/pnpm-workspace.yaml](../frontend/pnpm-workspace.yaml) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00034 frontend/scripts/api-proxy.mjs](../frontend/scripts/api-proxy.mjs) | Cấu hình và vận hành | 2 | 0 | 0 | 2 | 0 |
| [F00035 frontend/scripts/audit-prototype.mjs](../frontend/scripts/audit-prototype.mjs) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 1 |
| [F00039 frontend/scripts/check-availability-confirmation.cjs](../frontend/scripts/check-availability-confirmation.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00040 frontend/scripts/check-become-host-mobile.cjs](../frontend/scripts/check-become-host-mobile.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00041 frontend/scripts/check-become-host.cjs](../frontend/scripts/check-become-host.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00042 frontend/scripts/check-browser.cjs](../frontend/scripts/check-browser.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00046 frontend/scripts/check-design-system.cjs](../frontend/scripts/check-design-system.cjs) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F00047 frontend/scripts/check-detail-prototype.cjs](../frontend/scripts/check-detail-prototype.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00049 frontend/scripts/check-global-loading.cjs](../frontend/scripts/check-global-loading.cjs) | Cấu hình và vận hành | 6 | 0 | 0 | 0 | 0 |
| [F00053 frontend/scripts/check-home-mobile.cjs](../frontend/scripts/check-home-mobile.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00054 frontend/scripts/check-host-account-identity.cjs](../frontend/scripts/check-host-account-identity.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00057 frontend/scripts/check-host-identity-edit.cjs](../frontend/scripts/check-host-identity-edit.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 1 |
| [F00058 frontend/scripts/check-host-identity-two-sides.cjs](../frontend/scripts/check-host-identity-two-sides.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00059 frontend/scripts/check-host-management-layout.cjs](../frontend/scripts/check-host-management-layout.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00061 frontend/scripts/check-host-onboarding.cjs](../frontend/scripts/check-host-onboarding.cjs) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F00062 frontend/scripts/check-host-phone-popup.cjs](../frontend/scripts/check-host-phone-popup.cjs) | Cấu hình và vận hành | 4 | 0 | 0 | 0 | 0 |
| [F00064 frontend/scripts/check-host-registration-banner.cjs](../frontend/scripts/check-host-registration-banner.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00069 frontend/scripts/check-logout-confirm.cjs](../frontend/scripts/check-logout-confirm.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00073 frontend/scripts/check-motion-portals.cjs](../frontend/scripts/check-motion-portals.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00074 frontend/scripts/check-motion.cjs](../frontend/scripts/check-motion.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00075 frontend/scripts/check-multi-floor-layout.cjs](../frontend/scripts/check-multi-floor-layout.cjs) | Cấu hình và vận hành | 7 | 0 | 0 | 0 | 0 |
| [F00076 frontend/scripts/check-multiple-properties.cjs](../frontend/scripts/check-multiple-properties.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00077 frontend/scripts/check-onboarding-and-rebrand.cjs](../frontend/scripts/check-onboarding-and-rebrand.cjs) | Cấu hình và vận hành | 6 | 0 | 0 | 0 | 0 |
| [F00078 frontend/scripts/check-otp-input.cjs](../frontend/scripts/check-otp-input.cjs) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F00079 frontend/scripts/check-otp-preview.cjs](../frontend/scripts/check-otp-preview.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00096 frontend/scripts/check-public-home.cjs](../frontend/scripts/check-public-home.cjs) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F00097 frontend/scripts/check-registration-draft.cjs](../frontend/scripts/check-registration-draft.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00098 frontend/scripts/check-registration-file-focus.cjs](../frontend/scripts/check-registration-file-focus.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00112 frontend/scripts/check-route-scroll.cjs](../frontend/scripts/check-route-scroll.cjs) | Cấu hình và vận hành | 5 | 0 | 0 | 0 | 0 |
| [F00113 frontend/scripts/check-sample-excel.cjs](../frontend/scripts/check-sample-excel.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00115 frontend/scripts/check-search-prototype.cjs](../frontend/scripts/check-search-prototype.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00116 frontend/scripts/check-service-feedback.cjs](../frontend/scripts/check-service-feedback.cjs) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F00117 frontend/scripts/check-service-identity.cjs](../frontend/scripts/check-service-identity.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00118 frontend/scripts/check-service-registration-modal.cjs](../frontend/scripts/check-service-registration-modal.cjs) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F00119 frontend/scripts/check-service-requests.cjs](../frontend/scripts/check-service-requests.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00120 frontend/scripts/check-service-review.cjs](../frontend/scripts/check-service-review.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00121 frontend/scripts/check-services-discovery.cjs](../frontend/scripts/check-services-discovery.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00122 frontend/scripts/check-services-management.cjs](../frontend/scripts/check-services-management.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00123 frontend/scripts/check-services-merged.cjs](../frontend/scripts/check-services-merged.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00124 frontend/scripts/check-staff-combined-application.cjs](../frontend/scripts/check-staff-combined-application.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00126 frontend/scripts/check-staff-host-applications.cjs](../frontend/scripts/check-staff-host-applications.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00127 frontend/scripts/check-staff-host-queue.cjs](../frontend/scripts/check-staff-host-queue.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00128 frontend/scripts/check-staff-navigation.cjs](../frontend/scripts/check-staff-navigation.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00129 frontend/scripts/check-staff-service-applications.cjs](../frontend/scripts/check-staff-service-applications.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00130 frontend/scripts/check-staff-workspace.cjs](../frontend/scripts/check-staff-workspace.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00131 frontend/scripts/check-supplement-modal.cjs](../frontend/scripts/check-supplement-modal.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00132 frontend/scripts/check-verification-detail-design.cjs](../frontend/scripts/check-verification-detail-design.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00135 frontend/scripts/intellij-dev.mjs](../frontend/scripts/intellij-dev.mjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00136 frontend/src/App.jsx](../frontend/src/App.jsx) | Web React | 3 | 9 | 0 | 1 | 15 |
| [F00144 frontend/src/components/AppErrorBoundary.jsx](../frontend/src/components/AppErrorBoundary.jsx) | Web React | 3 | 1 | 0 | 1 | 2 |
| [F00170 frontend/src/components/ComparisonBar.jsx](../frontend/src/components/ComparisonBar.jsx) | Web React | 5 | 4 | 0 | 2 | 3 |
| [F00175 frontend/src/components/FormField.jsx](../frontend/src/components/FormField.jsx) | Web React | 1 | 1 | 0 | 2 | 2 |
| [F00179 frontend/src/components/HomeFilterSelect.jsx](../frontend/src/components/HomeFilterSelect.jsx) | Web React | 5 | 6 | 0 | 1 | 0 |
| [F00180 frontend/src/components/HostAccountApplicationForm.jsx](../frontend/src/components/HostAccountApplicationForm.jsx) | Web React | 6 | 23 | 0 | 2 | 9 |
| [F00181 frontend/src/components/HostActionMenu.jsx](../frontend/src/components/HostActionMenu.jsx) | Web React | 4 | 4 | 0 | 3 | 1 |
| [F00182 frontend/src/components/HostAvailabilityConfirmation.jsx](../frontend/src/components/HostAvailabilityConfirmation.jsx) | Web React | 2 | 6 | 0 | 1 | 5 |
| [F00183 frontend/src/components/HostCameraModal.jsx](../frontend/src/components/HostCameraModal.jsx) | Web React | 4 | 4 | 0 | 1 | 2 |
| [F00184 frontend/src/components/HostDrawer.jsx](../frontend/src/components/HostDrawer.jsx) | Web React | 1 | 2 | 0 | 9 | 2 |
| [F00185 frontend/src/components/HostEmptyState.jsx](../frontend/src/components/HostEmptyState.jsx) | Web React | 1 | 1 | 0 | 3 | 1 |
| [F00186 frontend/src/components/HostHeaderSlot.jsx](../frontend/src/components/HostHeaderSlot.jsx) | Web React | 1 | 0 | 0 | 2 | 0 |
| [F00187 frontend/src/components/HostIdentityImage.jsx](../frontend/src/components/HostIdentityImage.jsx) | Web React | 2 | 1 | 0 | 5 | 1 |
| [F00188 frontend/src/components/HostManagementShell.jsx](../frontend/src/components/HostManagementShell.jsx) | Web React | 19 | 10 | 0 | 8 | 4 |
| [F00189 frontend/src/components/HostOnboardingSidebar.jsx](../frontend/src/components/HostOnboardingSidebar.jsx) | Web React | 1 | 0 | 0 | 1 | 1 |
| [F00190 frontend/src/components/HostOnboardingStatus.jsx](../frontend/src/components/HostOnboardingStatus.jsx) | Web React | 1 | 3 | 0 | 1 | 1 |
| [F00191 frontend/src/components/HostPhoneVerificationModal.jsx](../frontend/src/components/HostPhoneVerificationModal.jsx) | Web React | 3 | 7 | 0 | 3 | 5 |
| [F00196 frontend/src/components/HostRegistrationBanner.jsx](../frontend/src/components/HostRegistrationBanner.jsx) | Web React | 3 | 2 | 0 | 1 | 2 |
| [F00197 frontend/src/components/HostSetupRequired.jsx](../frontend/src/components/HostSetupRequired.jsx) | Web React | 1 | 1 | 0 | 9 | 1 |
| [F00198 frontend/src/components/HostTermsModal.jsx](../frontend/src/components/HostTermsModal.jsx) | Web React | 1 | 3 | 0 | 2 | 4 |
| [F00199 frontend/src/components/LogoutConfirmation.jsx](../frontend/src/components/LogoutConfirmation.jsx) | Web React | 3 | 6 | 0 | 1 | 1 |
| [F00204 frontend/src/components/OperationsLink.jsx](../frontend/src/components/OperationsLink.jsx) | Web React | 1 | 1 | 0 | 15 | 2 |
| [F00206 frontend/src/components/PortalUI.jsx](../frontend/src/components/PortalUI.jsx) | Web React | 9 | 5 | 0 | 87 | 2 |
| [F00238 frontend/src/components/SearchPrototypeCard.jsx](../frontend/src/components/SearchPrototypeCard.jsx) | Web React | 1 | 5 | 0 | 1 | 7 |
| [F00242 frontend/src/components/ServiceCancellation.jsx](../frontend/src/components/ServiceCancellation.jsx) | Web React | 3 | 4 | 0 | 2 | 3 |
| [F00244 frontend/src/components/ServiceDiscoveryParts.jsx](../frontend/src/components/ServiceDiscoveryParts.jsx) | Web React | 3 | 4 | 0 | 3 | 4 |
| [F00245 frontend/src/components/ServiceExpandableText.jsx](../frontend/src/components/ServiceExpandableText.jsx) | Web React | 1 | 1 | 0 | 1 | 1 |
| [F00247 frontend/src/components/ServiceFormSelect.jsx](../frontend/src/components/ServiceFormSelect.jsx) | Web React | 4 | 6 | 0 | 2 | 2 |
| [F00248 frontend/src/components/ServiceGallery.jsx](../frontend/src/components/ServiceGallery.jsx) | Web React | 7 | 9 | 0 | 3 | 3 |
| [F00249 frontend/src/components/ServiceIdentityUpload.jsx](../frontend/src/components/ServiceIdentityUpload.jsx) | Web React | 2 | 5 | 0 | 1 | 3 |
| [F00251 frontend/src/components/ServiceMoneyInput.jsx](../frontend/src/components/ServiceMoneyInput.jsx) | Web React | 1 | 1 | 0 | 1 | 2 |
| [F00252 frontend/src/components/ServicePhoto.jsx](../frontend/src/components/ServicePhoto.jsx) | Web React | 1 | 2 | 0 | 4 | 2 |
| [F00253 frontend/src/components/ServicePrice.jsx](../frontend/src/components/ServicePrice.jsx) | Web React | 1 | 0 | 0 | 4 | 1 |
| [F00259 frontend/src/components/ServicesCatalog.jsx](../frontend/src/components/ServicesCatalog.jsx) | Web React | 14 | 30 | 0 | 2 | 28 |
| [F00261 frontend/src/components/StaffServiceListUI.jsx](../frontend/src/components/StaffServiceListUI.jsx) | Web React | 6 | 3 | 0 | 2 | 3 |
| [F00262 frontend/src/components/StaffUI.jsx](../frontend/src/components/StaffUI.jsx) | Web React | 9 | 2 | 0 | 4 | 5 |
| [F00263 frontend/src/components/SupplementRequestFields.jsx](../frontend/src/components/SupplementRequestFields.jsx) | Web React | 1 | 3 | 0 | 1 | 2 |
| [F00265 frontend/src/components/VerificationChangeComparison.jsx](../frontend/src/components/VerificationChangeComparison.jsx) | Web React | 2 | 0 | 0 | 1 | 1 |
| [F00266 frontend/src/components/VerificationDetailSections.jsx](../frontend/src/components/VerificationDetailSections.jsx) | Web React | 7 | 5 | 0 | 2 | 7 |
| [F00267 frontend/src/components/VerificationHostApplication.jsx](../frontend/src/components/VerificationHostApplication.jsx) | Web React | 1 | 1 | 0 | 1 | 4 |
| [F00272 frontend/src/components/VndMoneyInput.jsx](../frontend/src/components/VndMoneyInput.jsx) | Web React | 3 | 2 | 0 | 7 | 0 |
| [F00307 frontend/src/components/brand/BrandIcon.jsx](../frontend/src/components/brand/BrandIcon.jsx) | Web React | 1 | 0 | 0 | 3 | 1 |
| [F00308 frontend/src/components/brand/BrandLogo.jsx](../frontend/src/components/brand/BrandLogo.jsx) | Web React | 1 | 2 | 0 | 2 | 2 |
| [F00309 frontend/src/components/brand/index.js](../frontend/src/components/brand/index.js) | Web React | 0 | 0 | 0 | 9 | 3 |
| [F00310 frontend/src/components/common/Breadcrumb.jsx](../frontend/src/components/common/Breadcrumb.jsx) | Web React | 3 | 2 | 0 | 1 | 2 |
| [F00311 frontend/src/components/common/Button.jsx](../frontend/src/components/common/Button.jsx) | Web React | 1 | 0 | 0 | 36 | 0 |
| [F00312 frontend/src/components/common/Container.jsx](../frontend/src/components/common/Container.jsx) | Web React | 1 | 0 | 0 | 0 | 0 |
| [F00314 frontend/src/components/common/Field.jsx](../frontend/src/components/common/Field.jsx) | Web React | 1 | 0 | 0 | 22 | 0 |
| [F00315 frontend/src/components/common/KpiCard.jsx](../frontend/src/components/common/KpiCard.jsx) | Web React | 1 | 2 | 0 | 0 | 0 |
| [F00316 frontend/src/components/common/Modal.jsx](../frontend/src/components/common/Modal.jsx) | Web React | 4 | 2 | 0 | 36 | 1 |
| [F00317 frontend/src/components/common/Pagination.jsx](../frontend/src/components/common/Pagination.jsx) | Web React | 1 | 3 | 0 | 4 | 2 |
| [F00318 frontend/src/components/common/StatusBadge.jsx](../frontend/src/components/common/StatusBadge.jsx) | Web React | 1 | 0 | 0 | 7 | 0 |
| [F00319 frontend/src/components/comparison/MonthlyCostEstimator.jsx](../frontend/src/components/comparison/MonthlyCostEstimator.jsx) | Web React | 2 | 4 | 0 | 1 | 2 |
| [F00322 frontend/src/components/detail/DetailPrototypeParts.jsx](../frontend/src/components/detail/DetailPrototypeParts.jsx) | Web React | 6 | 6 | 0 | 8 | 5 |
| [F00323 frontend/src/components/detail/DetailPrototypeShell.jsx](../frontend/src/components/detail/DetailPrototypeShell.jsx) | Web React | 1 | 13 | 0 | 11 | 1 |
| [F00327 frontend/src/components/layout/HostSidebar.jsx](../frontend/src/components/layout/HostSidebar.jsx) | Web React | 16 | 37 | 0 | 1 | 4 |
| [F00328 frontend/src/components/layout/HostTopbar.jsx](../frontend/src/components/layout/HostTopbar.jsx) | Web React | 3 | 10 | 0 | 0 | 2 |
| [F00329 frontend/src/components/layout/PublicFooter.jsx](../frontend/src/components/layout/PublicFooter.jsx) | Web React | 1 | 13 | 0 | 1 | 1 |
| [F00330 frontend/src/components/layout/PublicNavbar.jsx](../frontend/src/components/layout/PublicNavbar.jsx) | Web React | 6 | 28 | 0 | 1 | 9 |
| [F00331 frontend/src/components/layout/StaffSidebar.jsx](../frontend/src/components/layout/StaffSidebar.jsx) | Web React | 7 | 20 | 0 | 1 | 3 |
| [F00332 frontend/src/components/layout/StaffTopbar.jsx](../frontend/src/components/layout/StaffTopbar.jsx) | Web React | 1 | 4 | 0 | 0 | 2 |
| [F00333 frontend/src/components/loading/BrandEmblem.jsx](../frontend/src/components/loading/BrandEmblem.jsx) | Web React | 1 | 0 | 0 | 3 | 1 |
| [F00334 frontend/src/components/loading/ButtonLoading.jsx](../frontend/src/components/loading/ButtonLoading.jsx) | Web React | 2 | 0 | 0 | 1 | 0 |
| [F00335 frontend/src/components/loading/GlobalLoading.jsx](../frontend/src/components/loading/GlobalLoading.jsx) | Web React | 1 | 2 | 0 | 3 | 3 |
| [F00336 frontend/src/components/loading/GlobalLoadingOverlay.jsx](../frontend/src/components/loading/GlobalLoadingOverlay.jsx) | Web React | 1 | 0 | 0 | 1 | 2 |
| [F00337 frontend/src/components/loading/PageLoading.jsx](../frontend/src/components/loading/PageLoading.jsx) | Web React | 1 | 0 | 0 | 1 | 2 |
| [F00338 frontend/src/components/loading/SkeletonLoading.jsx](../frontend/src/components/loading/SkeletonLoading.jsx) | Web React | 1 | 0 | 0 | 1 | 0 |
| [F00339 frontend/src/components/loading/index.js](../frontend/src/components/loading/index.js) | Web React | 0 | 0 | 0 | 3 | 9 |
| [F00340 frontend/src/components/loading/loading-manager.js](../frontend/src/components/loading/loading-manager.js) | Web React | 4 | 0 | 0 | 3 | 1 |
| [F00341 frontend/src/components/loading/loading-policy.js](../frontend/src/components/loading/loading-policy.js) | Web React | 3 | 0 | 0 | 5 | 0 |
| [F00354 frontend/src/components/motion/MotionUI.jsx](../frontend/src/components/motion/MotionUI.jsx) | Web React | 8 | 2 | 0 | 102 | 0 |
| [F00391 frontend/src/components/search/SearchFilterDrawer.jsx](../frontend/src/components/search/SearchFilterDrawer.jsx) | Web React | 3 | 14 | 0 | 1 | 5 |
| [F00392 frontend/src/components/search/SearchHeroBanner.jsx](../frontend/src/components/search/SearchHeroBanner.jsx) | Web React | 2 | 0 | 0 | 1 | 0 |
| [F00395 frontend/src/components/search/SearchSkeletonGrid.jsx](../frontend/src/components/search/SearchSkeletonGrid.jsx) | Web React | 2 | 0 | 0 | 2 | 0 |
| [F00396 frontend/src/components/services/ServiceCard.jsx](../frontend/src/components/services/ServiceCard.jsx) | Web React | 2 | 4 | 0 | 1 | 6 |
| [F00397 frontend/src/components/services/ServiceContactModal.jsx](../frontend/src/components/services/ServiceContactModal.jsx) | Web React | 3 | 4 | 0 | 1 | 3 |
| [F00438 frontend/src/config/brand.js](../frontend/src/config/brand.js) | Web React | 1 | 0 | 0 | 13 | 0 |
| [F00442 frontend/src/context/LoadingContext.jsx](../frontend/src/context/LoadingContext.jsx) | Web React | 3 | 0 | 0 | 3 | 1 |
| [F00446 frontend/src/fixtures/mockHostData.js](../frontend/src/fixtures/mockHostData.js) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00448 frontend/src/fixtures/mockServices.js](../frontend/src/fixtures/mockServices.js) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00449 frontend/src/fixtures/mockStaffData.js](../frontend/src/fixtures/mockStaffData.js) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00451 frontend/src/hooks/useHostSidebarBadges.js](../frontend/src/hooks/useHostSidebarBadges.js) | Web React | 3 | 0 | 0 | 1 | 4 |
| [F00453 frontend/src/hooks/useServiceLive.js](../frontend/src/hooks/useServiceLive.js) | Web React | 3 | 0 | 0 | 8 | 2 |
| [F00456 frontend/src/layouts/PortalLayout.jsx](../frontend/src/layouts/PortalLayout.jsx) | Web React | 13 | 42 | 0 | 1 | 23 |
| [F00457 frontend/src/main.jsx](../frontend/src/main.jsx) | Web React | 0 | 0 | 0 | 0 | 17 |
| [F00461 frontend/src/pages/BecomeHostPage.jsx](../frontend/src/pages/BecomeHostPage.jsx) | Web React | 15 | 11 | 0 | 0 | 15 |
| [F00462 frontend/src/pages/BecomeHostPrototype.jsx](../frontend/src/pages/BecomeHostPrototype.jsx) | Web React | 5 | 41 | 0 | 1 | 3 |
| [F00466 frontend/src/pages/HostOnboardingPage.jsx](../frontend/src/pages/HostOnboardingPage.jsx) | Web React | 14 | 19 | 0 | 1 | 18 |
| [F00468 frontend/src/pages/LegalPolicyPage.jsx](../frontend/src/pages/LegalPolicyPage.jsx) | Web React | 1 | 11 | 0 | 1 | 4 |
| [F00470 frontend/src/pages/PortalScreens.jsx](../frontend/src/pages/PortalScreens.jsx) | Web React | 1 | 0 | 0 | 1 | 50 |
| [F00482 frontend/src/pages/host/HostManagementWorkspace.jsx](../frontend/src/pages/host/HostManagementWorkspace.jsx) | Web React | 1 | 0 | 0 | 1 | 5 |
| [F00504 frontend/src/pages/public/DetailPage.jsx](../frontend/src/pages/public/DetailPage.jsx) | Web React | 0 | 0 | 0 | 1 | 1 |
| [F00505 frontend/src/pages/public/DetailPrototype.jsx](../frontend/src/pages/public/DetailPrototype.jsx) | Web React | 3 | 26 | 0 | 1 | 9 |
| [F00507 frontend/src/pages/public/HomeLandingPage.jsx](../frontend/src/pages/public/HomeLandingPage.jsx) | Web React | 9 | 9 | 0 | 1 | 11 |
| [F00508 frontend/src/pages/public/HomePage.jsx](../frontend/src/pages/public/HomePage.jsx) | Web React | 0 | 0 | 0 | 1 | 1 |
| [F00509 frontend/src/pages/public/HomePrototype.jsx](../frontend/src/pages/public/HomePrototype.jsx) | Web React | 1 | 28 | 0 | 1 | 2 |
| [F00514 frontend/src/pages/public/SearchPage.jsx](../frontend/src/pages/public/SearchPage.jsx) | Web React | 27 | 54 | 0 | 2 | 27 |
| [F00517 frontend/src/pages/public/TenantBillsPage.jsx](../frontend/src/pages/public/TenantBillsPage.jsx) | Web React | 15 | 24 | 0 | 1 | 18 |
| [F00524 frontend/src/pages/staff/StaffHostDetailTemplate.jsx](../frontend/src/pages/staff/StaffHostDetailTemplate.jsx) | Web React | 1 | 4 | 0 | 1 | 5 |
| [F00525 frontend/src/pages/staff/StaffHostListTemplate.jsx](../frontend/src/pages/staff/StaffHostListTemplate.jsx) | Web React | 3 | 6 | 0 | 1 | 3 |
| [F00526 frontend/src/pages/staff/StaffHostModalTemplate.jsx](../frontend/src/pages/staff/StaffHostModalTemplate.jsx) | Web React | 1 | 2 | 0 | 1 | 2 |
| [F00527 frontend/src/pages/staff/StaffHostRegistrationDetailPage.jsx](../frontend/src/pages/staff/StaffHostRegistrationDetailPage.jsx) | Web React | 11 | 9 | 0 | 1 | 6 |
| [F00528 frontend/src/pages/staff/StaffHostRegistrationsPage.jsx](../frontend/src/pages/staff/StaffHostRegistrationsPage.jsx) | Web React | 10 | 9 | 0 | 1 | 6 |
| [F00529 frontend/src/pages/staff/StaffHostShell.jsx](../frontend/src/pages/staff/StaffHostShell.jsx) | Web React | 2 | 0 | 0 | 4 | 5 |
| [F00532 frontend/src/pages/staff/StaffServiceApplicationsPage.jsx](../frontend/src/pages/staff/StaffServiceApplicationsPage.jsx) | Web React | 13 | 18 | 0 | 1 | 17 |
| [F00538 frontend/src/routing/host-navigation.js](../frontend/src/routing/host-navigation.js) | Web React | 5 | 0 | 0 | 3 | 0 |
| [F00539 frontend/src/routing/lazy-page.js](../frontend/src/routing/lazy-page.js) | Web React | 3 | 0 | 0 | 4 | 0 |
| [F00540 frontend/src/routing/operations-navigation.js](../frontend/src/routing/operations-navigation.js) | Web React | 1 | 0 | 0 | 5 | 0 |
| [F00541 frontend/src/routing/screens.js](../frontend/src/routing/screens.js) | Web React | 5 | 0 | 0 | 13 | 1 |
| [F00542 frontend/src/routing/session-destination.js](../frontend/src/routing/session-destination.js) | Web React | 1 | 0 | 0 | 2 | 1 |
| [F00543 frontend/src/routing/staff-navigation.js](../frontend/src/routing/staff-navigation.js) | Web React | 4 | 0 | 0 | 3 | 0 |
| [F00547 frontend/src/services/application-status.js](../frontend/src/services/application-status.js) | Web React | 16 | 0 | 0 | 7 | 1 |
| [F00549 frontend/src/services/availability.js](../frontend/src/services/availability.js) | Web React | 2 | 0 | 0 | 8 | 0 |
| [F00550 frontend/src/services/citizen-identity-images.js](../frontend/src/services/citizen-identity-images.js) | Web React | 2 | 0 | 0 | 2 | 0 |
| [F00564 frontend/src/services/detail-prototype.js](../frontend/src/services/detail-prototype.js) | Web React | 3 | 0 | 0 | 11 | 4 |
| [F00568 frontend/src/services/host-applications.js](../frontend/src/services/host-applications.js) | Web React | 4 | 0 | 0 | 4 | 1 |
| [F00569 frontend/src/services/host-management.js](../frontend/src/services/host-management.js) | Web React | 17 | 0 | 0 | 32 | 0 |
| [F00570 frontend/src/services/host-onboarding.js](../frontend/src/services/host-onboarding.js) | Web React | 7 | 0 | 0 | 1 | 1 |
| [F00572 frontend/src/services/host.js](../frontend/src/services/host.js) | Web React | 30 | 0 | 0 | 35 | 2 |
| [F00583 frontend/src/services/pagination.js](../frontend/src/services/pagination.js) | Web React | 1 | 0 | 0 | 5 | 0 |
| [F00592 frontend/src/services/public-catalog-version.js](../frontend/src/services/public-catalog-version.js) | Web React | 2 | 0 | 0 | 2 | 0 |
| [F00594 frontend/src/services/public-properties.js](../frontend/src/services/public-properties.js) | Web React | 7 | 0 | 0 | 2 | 0 |
| [F00595 frontend/src/services/public-services.js](../frontend/src/services/public-services.js) | Web React | 6 | 0 | 0 | 4 | 1 |
| [F00601 frontend/src/services/retry-read.js](../frontend/src/services/retry-read.js) | Web React | 1 | 0 | 0 | 2 | 0 |
| [F00614 frontend/src/services/search-origin.js](../frontend/src/services/search-origin.js) | Web React | 15 | 0 | 0 | 19 | 2 |
| [F00615 frontend/src/services/search-prototype.js](../frontend/src/services/search-prototype.js) | Web React | 6 | 0 | 0 | 6 | 1 |
| [F00616 frontend/src/services/service-applications-view.js](../frontend/src/services/service-applications-view.js) | Web React | 5 | 0 | 0 | 1 | 0 |
| [F00617 frontend/src/services/service-areas.js](../frontend/src/services/service-areas.js) | Web React | 7 | 0 | 0 | 8 | 1 |
| [F00618 frontend/src/services/service-catalog.js](../frontend/src/services/service-catalog.js) | Web React | 4 | 0 | 0 | 2 | 1 |
| [F00619 frontend/src/services/service-category.js](../frontend/src/services/service-category.js) | Web React | 1 | 0 | 0 | 3 | 0 |
| [F00620 frontend/src/services/service-discovery.js](../frontend/src/services/service-discovery.js) | Web React | 5 | 0 | 0 | 4 | 0 |
| [F00621 frontend/src/services/service-feedback.js](../frontend/src/services/service-feedback.js) | Web React | 16 | 0 | 0 | 8 | 1 |
| [F00622 frontend/src/services/service-form.js](../frontend/src/services/service-form.js) | Web React | 3 | 0 | 0 | 4 | 0 |
| [F00623 frontend/src/services/service-live.js](../frontend/src/services/service-live.js) | Web React | 1 | 0 | 0 | 2 | 0 |
| [F00624 frontend/src/services/service-price.js](../frontend/src/services/service-price.js) | Web React | 3 | 0 | 0 | 3 | 0 |
| [F00625 frontend/src/services/service-registration.js](../frontend/src/services/service-registration.js) | Web React | 19 | 0 | 0 | 12 | 4 |
| [F00626 frontend/src/services/service-requests.js](../frontend/src/services/service-requests.js) | Web React | 10 | 0 | 0 | 2 | 1 |
| [F00627 frontend/src/services/service-review.js](../frontend/src/services/service-review.js) | Web React | 9 | 0 | 0 | 5 | 1 |
| [F00629 frontend/src/services/staff-host-applications.js](../frontend/src/services/staff-host-applications.js) | Web React | 8 | 0 | 0 | 5 | 1 |
| [F00630 frontend/src/services/staff-verifications.js](../frontend/src/services/staff-verifications.js) | Web React | 11 | 0 | 0 | 4 | 0 |
| [F00631 frontend/src/services/staff.js](../frontend/src/services/staff.js) | Web React | 8 | 0 | 0 | 5 | 1 |
| [F00632 frontend/src/services/supplement-request.js](../frontend/src/services/supplement-request.js) | Web React | 6 | 0 | 0 | 6 | 1 |
| [F00634 frontend/src/services/ui-clock.js](../frontend/src/services/ui-clock.js) | Web React | 3 | 0 | 0 | 9 | 0 |
| [F00636 frontend/src/services/verification-detail.js](../frontend/src/services/verification-detail.js) | Web React | 4 | 0 | 0 | 5 | 1 |
| [F00647 frontend/src/styles/availability.css](../frontend/src/styles/availability.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00649 frontend/src/styles/become-host-integration.css](../frontend/src/styles/become-host-integration.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00650 frontend/src/styles/become-host-mobile.css](../frontend/src/styles/become-host-mobile.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00651 frontend/src/styles/become-host-prototype.css](../frontend/src/styles/become-host-prototype.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00652 frontend/src/styles/become-host-refinement.css](../frontend/src/styles/become-host-refinement.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00655 frontend/src/styles/brand.css](../frontend/src/styles/brand.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00671 frontend/src/styles/design-system.css](../frontend/src/styles/design-system.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00672 frontend/src/styles/detail-prototype-integration.css](../frontend/src/styles/detail-prototype-integration.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00673 frontend/src/styles/detail-prototype.css](../frontend/src/styles/detail-prototype.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00674 frontend/src/styles/detail.css](../frontend/src/styles/detail.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00677 frontend/src/styles/feature-upgrade-gate.css](../frontend/src/styles/feature-upgrade-gate.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00678 frontend/src/styles/home-landing.css](../frontend/src/styles/home-landing.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00679 frontend/src/styles/home-mobile.css](../frontend/src/styles/home-mobile.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00680 frontend/src/styles/home-prototype-integration.css](../frontend/src/styles/home-prototype-integration.css) | Web React | 0 | 0 | 0 | 13 | 0 |
| [F00681 frontend/src/styles/home-prototype.css](../frontend/src/styles/home-prototype.css) | Web React | 0 | 0 | 0 | 14 | 0 |
| [F00682 frontend/src/styles/home.css](../frontend/src/styles/home.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00683 frontend/src/styles/host-account-application.css](../frontend/src/styles/host-account-application.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00688 frontend/src/styles/host-empty-state.css](../frontend/src/styles/host-empty-state.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00689 frontend/src/styles/host-header.css](../frontend/src/styles/host-header.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00690 frontend/src/styles/host-management-saas.css](../frontend/src/styles/host-management-saas.css) | Web React | 0 | 0 | 0 | 7 | 0 |
| [F00693 frontend/src/styles/host-onboarding.css](../frontend/src/styles/host-onboarding.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00703 frontend/src/styles/host-registration-banner.css](../frontend/src/styles/host-registration-banner.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00704 frontend/src/styles/host-registration-dialogs.css](../frontend/src/styles/host-registration-dialogs.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00705 frontend/src/styles/host-registration-refinement.css](../frontend/src/styles/host-registration-refinement.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00714 frontend/src/styles/host-setup-required.css](../frontend/src/styles/host-setup-required.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00715 frontend/src/styles/host-sidebar.css](../frontend/src/styles/host-sidebar.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00722 frontend/src/styles/host-workspace.css](../frontend/src/styles/host-workspace.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00725 frontend/src/styles/leaflet.css](../frontend/src/styles/leaflet.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00726 frontend/src/styles/legal-policy.css](../frontend/src/styles/legal-policy.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00727 frontend/src/styles/loading.css](../frontend/src/styles/loading.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00729 frontend/src/styles/logout-confirm.css](../frontend/src/styles/logout-confirm.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00734 frontend/src/styles/motion.css](../frontend/src/styles/motion.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00740 frontend/src/styles/portal.css](../frontend/src/styles/portal.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00753 frontend/src/styles/public-navbar.css](../frontend/src/styles/public-navbar.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00754 frontend/src/styles/public-task-dialogs.css](../frontend/src/styles/public-task-dialogs.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00757 frontend/src/styles/reverification.css](../frontend/src/styles/reverification.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00771 frontend/src/styles/search-prototype-integration.css](../frontend/src/styles/search-prototype-integration.css) | Web React | 0 | 0 | 0 | 3 | 0 |
| [F00772 frontend/src/styles/search-prototype.css](../frontend/src/styles/search-prototype.css) | Web React | 0 | 0 | 0 | 4 | 0 |
| [F00773 frontend/src/styles/search-redesign.css](../frontend/src/styles/search-redesign.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00774 frontend/src/styles/search.css](../frontend/src/styles/search.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00777 frontend/src/styles/service-applications.css](../frontend/src/styles/service-applications.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00778 frontend/src/styles/service-catalog.css](../frontend/src/styles/service-catalog.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00779 frontend/src/styles/service-detail-layout.css](../frontend/src/styles/service-detail-layout.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00780 frontend/src/styles/service-detail.css](../frontend/src/styles/service-detail.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00781 frontend/src/styles/service-feedback.css](../frontend/src/styles/service-feedback.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00782 frontend/src/styles/service-ratings.css](../frontend/src/styles/service-ratings.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00783 frontend/src/styles/service-registration-form.css](../frontend/src/styles/service-registration-form.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00784 frontend/src/styles/service-registration-modal.css](../frontend/src/styles/service-registration-modal.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00785 frontend/src/styles/service-requests.css](../frontend/src/styles/service-requests.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00786 frontend/src/styles/services-discovery.css](../frontend/src/styles/services-discovery.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00787 frontend/src/styles/services-redesign.css](../frontend/src/styles/services-redesign.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00788 frontend/src/styles/services.css](../frontend/src/styles/services.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00794 frontend/src/styles/staff-host-decision-modal.css](../frontend/src/styles/staff-host-decision-modal.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00795 frontend/src/styles/staff-host-integration.css](../frontend/src/styles/staff-host-integration.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00796 frontend/src/styles/staff-host-prototype.css](../frontend/src/styles/staff-host-prototype.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00797 frontend/src/styles/staff-host-workspace.css](../frontend/src/styles/staff-host-workspace.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00798 frontend/src/styles/staff-service-application-detail.css](../frontend/src/styles/staff-service-application-detail.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00799 frontend/src/styles/staff-service-detail.css](../frontend/src/styles/staff-service-detail.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00800 frontend/src/styles/staff-service-list.css](../frontend/src/styles/staff-service-list.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00801 frontend/src/styles/staff-service-lists.css](../frontend/src/styles/staff-service-lists.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00802 frontend/src/styles/staff-sidebar.css](../frontend/src/styles/staff-sidebar.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00804 frontend/src/styles/staff-verification-detail.css](../frontend/src/styles/staff-verification-detail.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00805 frontend/src/styles/staff-verifications-refinement.css](../frontend/src/styles/staff-verifications-refinement.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00806 frontend/src/styles/staff-workspace.css](../frontend/src/styles/staff-workspace.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00807 frontend/src/styles/styles.css](../frontend/src/styles/styles.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00808 frontend/src/styles/supplement-checklist.css](../frontend/src/styles/supplement-checklist.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00809 frontend/src/styles/tenant-bills.css](../frontend/src/styles/tenant-bills.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00811 frontend/src/styles/verification-decision-dialog.css](../frontend/src/styles/verification-decision-dialog.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00812 frontend/src/styles/verification-host-application.css](../frontend/src/styles/verification-host-application.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00815 frontend/src/styles/workspace-content.css](../frontend/src/styles/workspace-content.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00816 frontend/src/styles/workspace-header.css](../frontend/src/styles/workspace-header.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00820 frontend/tests/api-proxy.test.js](../frontend/tests/api-proxy.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00821 frontend/tests/application-status.test.js](../frontend/tests/application-status.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00824 frontend/tests/availability.test.js](../frontend/tests/availability.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 2 |
| [F00825 frontend/tests/become-host.test.js](../frontend/tests/become-host.test.js) | Kiểm thử | 15 | 0 | 0 | 0 | 0 |
| [F00838 frontend/tests/conditional-read.test.js](../frontend/tests/conditional-read.test.js) | Kiểm thử | 4 | 0 | 0 | 0 | 1 |
| [F00839 frontend/tests/detail-prototype.test.js](../frontend/tests/detail-prototype.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00841 frontend/tests/feature-upgrade-gate.test.js](../frontend/tests/feature-upgrade-gate.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 2 |
| [F00842 frontend/tests/fixtures/motion-harness.html](../frontend/tests/fixtures/motion-harness.html) | Kiểm thử | 0 | 0 | 0 | 0 | 0 |
| [F00843 frontend/tests/fixtures/motion-harness.jsx](../frontend/tests/fixtures/motion-harness.jsx) | Kiểm thử | 1 | 5 | 0 | 0 | 4 |
| [F00844 frontend/tests/global-loading.test.js](../frontend/tests/global-loading.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 3 |
| [F00846 frontend/tests/host-api.test.js](../frontend/tests/host-api.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 1 |
| [F00848 frontend/tests/host-logout.test.js](../frontend/tests/host-logout.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 0 |
| [F00849 frontend/tests/host-management.test.js](../frontend/tests/host-management.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00853 frontend/tests/host-registration.test.js](../frontend/tests/host-registration.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 0 |
| [F00854 frontend/tests/host-sidebar-redesign.test.js](../frontend/tests/host-sidebar-redesign.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00858 frontend/tests/lazy-page.test.js](../frontend/tests/lazy-page.test.js) | Kiểm thử | 5 | 0 | 0 | 0 | 1 |
| [F00880 frontend/tests/public-properties.test.js](../frontend/tests/public-properties.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 1 |
| [F00881 frontend/tests/public-services.test.js](../frontend/tests/public-services.test.js) | Kiểm thử | 4 | 0 | 0 | 0 | 1 |
| [F00895 frontend/tests/routing.test.js](../frontend/tests/routing.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00896 frontend/tests/search-origin.test.js](../frontend/tests/search-origin.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 4 |
| [F00897 frontend/tests/search-prototype.test.js](../frontend/tests/search-prototype.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 2 |
| [F00899 frontend/tests/service-applications-view.test.js](../frontend/tests/service-applications-view.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00900 frontend/tests/service-cancellation.test.js](../frontend/tests/service-cancellation.test.js) | Kiểm thử | 4 | 0 | 0 | 0 | 2 |
| [F00901 frontend/tests/service-catalog.test.js](../frontend/tests/service-catalog.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00902 frontend/tests/service-discovery.test.js](../frontend/tests/service-discovery.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00903 frontend/tests/service-feedback.test.js](../frontend/tests/service-feedback.test.js) | Kiểm thử | 10 | 0 | 0 | 0 | 1 |
| [F00904 frontend/tests/service-form.test.js](../frontend/tests/service-form.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00905 frontend/tests/service-identity.test.js](../frontend/tests/service-identity.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 1 |
| [F00906 frontend/tests/service-live.test.js](../frontend/tests/service-live.test.js) | Kiểm thử | 4 | 0 | 0 | 0 | 0 |
| [F00907 frontend/tests/service-management.test.js](../frontend/tests/service-management.test.js) | Kiểm thử | 6 | 0 | 0 | 0 | 1 |
| [F00908 frontend/tests/service-registration.test.js](../frontend/tests/service-registration.test.js) | Kiểm thử | 7 | 0 | 0 | 0 | 1 |
| [F00909 frontend/tests/service-requests.test.js](../frontend/tests/service-requests.test.js) | Kiểm thử | 4 | 0 | 0 | 0 | 1 |
| [F00910 frontend/tests/service-review.test.js](../frontend/tests/service-review.test.js) | Kiểm thử | 4 | 0 | 0 | 0 | 2 |
| [F00911 frontend/tests/service-supplement.test.js](../frontend/tests/service-supplement.test.js) | Kiểm thử | 4 | 0 | 0 | 0 | 2 |
| [F00912 frontend/tests/services-redesign.test.js](../frontend/tests/services-redesign.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00913 frontend/tests/session-destination.test.js](../frontend/tests/session-destination.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00914 frontend/tests/staff-api.test.js](../frontend/tests/staff-api.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 1 |
| [F00916 frontend/tests/staff-host-applications.test.js](../frontend/tests/staff-host-applications.test.js) | Kiểm thử | 6 | 0 | 0 | 0 | 2 |
| [F00917 frontend/tests/staff-sidebar-redesign.test.js](../frontend/tests/staff-sidebar-redesign.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00919 frontend/tests/staff-verifications.test.js](../frontend/tests/staff-verifications.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00920 frontend/tests/supplement-request.test.js](../frontend/tests/supplement-request.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00921 frontend/tests/tenant-bills.test.js](../frontend/tests/tenant-bills.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00924 frontend/tests/verification-detail.test.js](../frontend/tests/verification-detail.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00927 frontend/vite.config.js](../frontend/vite.config.js) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 1 |
| [F00928 mobile/app.config.ts](../mobile/app.config.ts) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00929 mobile/eslint.config.js](../mobile/eslint.config.js) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00930 mobile/scripts/backend.ps1](../mobile/scripts/backend.ps1) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00933 mobile/scripts/check-host-backend.cjs](../mobile/scripts/check-host-backend.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00934 mobile/scripts/check-host-management.cjs](../mobile/scripts/check-host-management.cjs) | Cấu hình và vận hành | 4 | 0 | 0 | 0 | 0 |
| [F00936 mobile/scripts/check-host.cjs](../mobile/scripts/check-host.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 1 |
| [F00937 mobile/scripts/check-listings.cjs](../mobile/scripts/check-listings.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00938 mobile/scripts/check-my-properties.cjs](../mobile/scripts/check-my-properties.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 1 | 0 |
| [F00939 mobile/scripts/check-phone-otp.cjs](../mobile/scripts/check-phone-otp.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00943 mobile/scripts/check-search-backend.cjs](../mobile/scripts/check-search-backend.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00944 mobile/scripts/check-search.cjs](../mobile/scripts/check-search.cjs) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F00945 mobile/scripts/dev.ps1](../mobile/scripts/dev.ps1) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F00946 mobile/scripts/reset-project.js](../mobile/scripts/reset-project.js) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00947 mobile/scripts/web.ps1](../mobile/scripts/web.ps1) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00948 mobile/src/app/(main)/_layout.tsx](../mobile/src/app/%28main%29/_layout.tsx) | Mobile Expo | 1 | 0 | 0 | 0 | 2 |
| [F00949 mobile/src/app/(main)/account.tsx](../mobile/src/app/%28main%29/account.tsx) | Mobile Expo | 5 | 24 | 0 | 0 | 12 |
| [F00951 mobile/src/app/(main)/explore.tsx](../mobile/src/app/%28main%29/explore.tsx) | Mobile Expo | 30 | 31 | 0 | 0 | 16 |
| [F00952 mobile/src/app/(main)/home.tsx](../mobile/src/app/%28main%29/home.tsx) | Mobile Expo | 1 | 0 | 0 | 0 | 3 |
| [F00956 mobile/src/app/(main)/services.tsx](../mobile/src/app/%28main%29/services.tsx) | Mobile Expo | 7 | 21 | 0 | 0 | 10 |
| [F00957 mobile/src/app/_layout.tsx](../mobile/src/app/_layout.tsx) | Mobile Expo | 3 | 5 | 0 | 0 | 13 |
| [F00958 mobile/src/app/account/edit.tsx](../mobile/src/app/account/edit.tsx) | Mobile Expo | 6 | 11 | 0 | 0 | 10 |
| [F00960 mobile/src/app/become-host.tsx](../mobile/src/app/become-host.tsx) | Mobile Expo | 13 | 33 | 0 | 0 | 18 |
| [F00961 mobile/src/app/bills/&#91;billId&#93;.tsx](../mobile/src/app/bills/%5BbillId%5D.tsx) | Mobile Expo | 8 | 14 | 0 | 0 | 5 |
| [F00962 mobile/src/app/bills/index.tsx](../mobile/src/app/bills/index.tsx) | Mobile Expo | 5 | 6 | 0 | 0 | 5 |
| [F00967 mobile/src/app/host/bill-detail.tsx](../mobile/src/app/host/bill-detail.tsx) | Mobile Expo | 6 | 11 | 0 | 0 | 14 |
| [F00972 mobile/src/app/host/discovery.tsx](../mobile/src/app/host/discovery.tsx) | Mobile Expo | 1 | 1 | 0 | 0 | 1 |
| [F00975 mobile/src/app/host/properties.tsx](../mobile/src/app/host/properties.tsx) | Mobile Expo | 1 | 1 | 0 | 0 | 2 |
| [F00986 mobile/src/app/index.tsx](../mobile/src/app/index.tsx) | Mobile Expo | 1 | 1 | 0 | 0 | 0 |
| [F00987 mobile/src/app/login.tsx](../mobile/src/app/login.tsx) | Mobile Expo | 1 | 0 | 0 | 0 | 1 |
| [F00988 mobile/src/app/register.tsx](../mobile/src/app/register.tsx) | Mobile Expo | 1 | 0 | 0 | 0 | 1 |
| [F00991 mobile/src/app/services/&#91;serviceId&#93;.tsx](../mobile/src/app/services/%5BserviceId%5D.tsx) | Mobile Expo | 9 | 26 | 0 | 0 | 12 |
| [F00992 mobile/src/app/services/register.tsx](../mobile/src/app/services/register.tsx) | Mobile Expo | 16 | 37 | 0 | 0 | 8 |
| [F00993 mobile/src/app/services/reports.tsx](../mobile/src/app/services/reports.tsx) | Mobile Expo | 4 | 10 | 0 | 0 | 8 |
| [F00994 mobile/src/app/services/requests.tsx](../mobile/src/app/services/requests.tsx) | Mobile Expo | 5 | 12 | 0 | 0 | 8 |
| [F00998 mobile/src/components/animated-icon.module.css](../mobile/src/components/animated-icon.module.css) | Mobile Expo | 0 | 0 | 0 | 1 | 0 |
| [F00999 mobile/src/components/animated-icon.tsx](../mobile/src/components/animated-icon.tsx) | Mobile Expo | 2 | 1 | 0 | 0 | 0 |
| [F01000 mobile/src/components/animated-icon.web.tsx](../mobile/src/components/animated-icon.web.tsx) | Mobile Expo | 2 | 0 | 0 | 0 | 1 |
| [F01001 mobile/src/components/app-tabs.tsx](../mobile/src/components/app-tabs.tsx) | Mobile Expo | 1 | 0 | 0 | 1 | 3 |
| [F01002 mobile/src/components/app-tabs.web.tsx](../mobile/src/components/app-tabs.web.tsx) | Mobile Expo | 3 | 6 | 0 | 0 | 2 |
| [F01019 mobile/src/components/brand/brand-logo.tsx](../mobile/src/components/brand/brand-logo.tsx) | Mobile Expo | 2 | 0 | 0 | 4 | 1 |
| [F01024 mobile/src/components/external-link.tsx](../mobile/src/components/external-link.tsx) | Mobile Expo | 1 | 2 | 0 | 0 | 0 |
| [F01029 mobile/src/components/hint-row.tsx](../mobile/src/components/hint-row.tsx) | Mobile Expo | 1 | 0 | 0 | 0 | 3 |
| [F01030 mobile/src/components/home/animated-pressable.tsx](../mobile/src/components/home/animated-pressable.tsx) | Mobile Expo | 3 | 2 | 0 | 114 | 1 |
| [F01031 mobile/src/components/home/featured-section.tsx](../mobile/src/components/home/featured-section.tsx) | Mobile Expo | 1 | 3 | 0 | 1 | 4 |
| [F01032 mobile/src/components/home/filter-bottom-sheet.tsx](../mobile/src/components/home/filter-bottom-sheet.tsx) | Mobile Expo | 13 | 21 | 0 | 2 | 5 |
| [F01033 mobile/src/components/home/home-categories.tsx](../mobile/src/components/home/home-categories.tsx) | Mobile Expo | 1 | 1 | 0 | 1 | 2 |
| [F01034 mobile/src/components/home/home-feedback-states.tsx](../mobile/src/components/home/home-feedback-states.tsx) | Mobile Expo | 3 | 2 | 0 | 5 | 3 |
| [F01035 mobile/src/components/home/home-header.tsx](../mobile/src/components/home/home-header.tsx) | Mobile Expo | 3 | 3 | 0 | 1 | 4 |
| [F01036 mobile/src/components/home/home-hero-banner.tsx](../mobile/src/components/home/home-hero-banner.tsx) | Mobile Expo | 4 | 5 | 0 | 1 | 5 |
| [F01037 mobile/src/components/home/home-search-bar.tsx](../mobile/src/components/home/home-search-bar.tsx) | Mobile Expo | 1 | 6 | 0 | 3 | 2 |
| [F01038 mobile/src/components/home/home-welcome.tsx](../mobile/src/components/home/home-welcome.tsx) | Mobile Expo | 1 | 1 | 0 | 1 | 3 |
| [F01041 mobile/src/components/home/tenant-home.tsx](../mobile/src/components/home/tenant-home.tsx) | Mobile Expo | 17 | 22 | 0 | 1 | 23 |
| [F01048 mobile/src/components/host/date-picker-sheet.tsx](../mobile/src/components/host/date-picker-sheet.tsx) | Mobile Expo | 8 | 13 | 0 | 2 | 6 |
| [F01050 mobile/src/components/host/host-list-screen.tsx](../mobile/src/components/host/host-list-screen.tsx) | Mobile Expo | 1 | 5 | 0 | 0 | 5 |
| [F01051 mobile/src/components/host/host-ui.tsx](../mobile/src/components/host/host-ui.tsx) | Mobile Expo | 7 | 8 | 0 | 11 | 7 |
| [F01055 mobile/src/components/host/management-ui.tsx](../mobile/src/components/host/management-ui.tsx) | Mobile Expo | 4 | 7 | 0 | 7 | 4 |
| [F01056 mobile/src/components/host/my-properties-screen.tsx](../mobile/src/components/host/my-properties-screen.tsx) | Mobile Expo | 8 | 15 | 0 | 1 | 7 |
| [F01057 mobile/src/components/host/onboarding-phone-sheet.tsx](../mobile/src/components/host/onboarding-phone-sheet.tsx) | Mobile Expo | 0 | 0 | 0 | 0 | 1 |
| [F01058 mobile/src/components/host/onboarding-stage1-form.tsx](../mobile/src/components/host/onboarding-stage1-form.tsx) | Mobile Expo | 2 | 8 | 0 | 1 | 7 |
| [F01059 mobile/src/components/host/onboarding-stage2-form.tsx](../mobile/src/components/host/onboarding-stage2-form.tsx) | Mobile Expo | 5 | 44 | 0 | 1 | 8 |
| [F01060 mobile/src/components/host/onboarding-status-view.tsx](../mobile/src/components/host/onboarding-status-view.tsx) | Mobile Expo | 2 | 4 | 0 | 1 | 4 |
| [F01061 mobile/src/components/host/onboarding-supplement-sheet.tsx](../mobile/src/components/host/onboarding-supplement-sheet.tsx) | Mobile Expo | 8 | 31 | 0 | 1 | 12 |
| [F01062 mobile/src/components/host/phone-verification-sheet.tsx](../mobile/src/components/host/phone-verification-sheet.tsx) | Mobile Expo | 10 | 15 | 0 | 2 | 8 |
| [F01069 mobile/src/components/host/registration-assist.tsx](../mobile/src/components/host/registration-assist.tsx) | Mobile Expo | 14 | 15 | 0 | 4 | 10 |
| [F01072 mobile/src/components/host/registration-pickers.tsx](../mobile/src/components/host/registration-pickers.tsx) | Mobile Expo | 4 | 14 | 0 | 5 | 4 |
| [F01085 mobile/src/components/host/signature-pad.tsx](../mobile/src/components/host/signature-pad.tsx) | Mobile Expo | 11 | 11 | 0 | 2 | 4 |
| [F01093 mobile/src/components/loading/global-loading.tsx](../mobile/src/components/loading/global-loading.tsx) | Mobile Expo | 6 | 2 | 0 | 1 | 7 |
| [F01094 mobile/src/components/loading/index.ts](../mobile/src/components/loading/index.ts) | Mobile Expo | 0 | 0 | 0 | 10 | 3 |
| [F01104 mobile/src/components/services/service-card.tsx](../mobile/src/components/services/service-card.tsx) | Mobile Expo | 2 | 5 | 0 | 1 | 5 |
| [F01105 mobile/src/components/services/service-category-grid.tsx](../mobile/src/components/services/service-category-grid.tsx) | Mobile Expo | 2 | 1 | 0 | 5 | 4 |
| [F01106 mobile/src/components/services/service-ratings-section.tsx](../mobile/src/components/services/service-ratings-section.tsx) | Mobile Expo | 13 | 25 | 0 | 1 | 7 |
| [F01107 mobile/src/components/services/service-registration-sheets.tsx](../mobile/src/components/services/service-registration-sheets.tsx) | Mobile Expo | 7 | 25 | 0 | 1 | 5 |
| [F01108 mobile/src/components/services/service-sheets.tsx](../mobile/src/components/services/service-sheets.tsx) | Mobile Expo | 9 | 35 | 0 | 2 | 7 |
| [F01109 mobile/src/components/themed-text.tsx](../mobile/src/components/themed-text.tsx) | Mobile Expo | 1 | 0 | 0 | 3 | 2 |
| [F01110 mobile/src/components/themed-view.tsx](../mobile/src/components/themed-view.tsx) | Mobile Expo | 1 | 0 | 0 | 3 | 2 |
| [F01111 mobile/src/components/tro-may/tro-may-bottom-sheet.tsx](../mobile/src/components/tro-may/tro-may-bottom-sheet.tsx) | Mobile Expo | 14 | 21 | 0 | 1 | 11 |
| [F01112 mobile/src/components/tro-may/tro-may-floating-assistant.tsx](../mobile/src/components/tro-may/tro-may-floating-assistant.tsx) | Mobile Expo | 2 | 2 | 0 | 1 | 7 |
| [F01113 mobile/src/components/ui/collapsible.tsx](../mobile/src/components/ui/collapsible.tsx) | Mobile Expo | 1 | 1 | 0 | 0 | 4 |
| [F01118 mobile/src/components/web-badge.tsx](../mobile/src/components/web-badge.tsx) | Mobile Expo | 1 | 0 | 0 | 0 | 3 |
| [F01119 mobile/src/config/brand.ts](../mobile/src/config/brand.ts) | Mobile Expo | 0 | 0 | 0 | 4 | 0 |
| [F01120 mobile/src/constants/motion.ts](../mobile/src/constants/motion.ts) | Mobile Expo | 2 | 0 | 0 | 84 | 0 |
| [F01121 mobile/src/constants/theme.ts](../mobile/src/constants/theme.ts) | Mobile Expo | 0 | 0 | 0 | 7 | 1 |
| [F01124 mobile/src/context/host-context.tsx](../mobile/src/context/host-context.tsx) | Mobile Expo | 8 | 0 | 0 | 27 | 4 |
| [F01125 mobile/src/context/host-mode-context.tsx](../mobile/src/context/host-mode-context.tsx) | Mobile Expo | 3 | 0 | 0 | 11 | 1 |
| [F01126 mobile/src/context/loading-context.tsx](../mobile/src/context/loading-context.tsx) | Mobile Expo | 3 | 0 | 0 | 3 | 1 |
| [F01128 mobile/src/context/tro-may-context.tsx](../mobile/src/context/tro-may-context.tsx) | Mobile Expo | 10 | 0 | 0 | 5 | 1 |
| [F01129 mobile/src/global.css](../mobile/src/global.css) | Mobile Expo | 0 | 0 | 0 | 1 | 0 |
| [F01130 mobile/src/hooks/use-color-scheme.ts](../mobile/src/hooks/use-color-scheme.ts) | Mobile Expo | 0 | 0 | 0 | 1 | 0 |
| [F01131 mobile/src/hooks/use-color-scheme.web.ts](../mobile/src/hooks/use-color-scheme.web.ts) | Mobile Expo | 2 | 0 | 0 | 0 | 0 |
| [F01133 mobile/src/hooks/use-listings.ts](../mobile/src/hooks/use-listings.ts) | Mobile Expo | 6 | 0 | 0 | 1 | 3 |
| [F01135 mobile/src/hooks/use-services-marketplace.ts](../mobile/src/hooks/use-services-marketplace.ts) | Mobile Expo | 10 | 0 | 0 | 1 | 3 |
| [F01136 mobile/src/hooks/use-theme.ts](../mobile/src/hooks/use-theme.ts) | Mobile Expo | 1 | 0 | 0 | 3 | 2 |
| [F01152 mobile/src/services/google-sign-in.ts](../mobile/src/services/google-sign-in.ts) | Mobile Expo | 4 | 0 | 0 | 1 | 1 |
| [F01153 mobile/src/services/host-edit.ts](../mobile/src/services/host-edit.ts) | Mobile Expo | 3 | 0 | 0 | 1 | 1 |
| [F01154 mobile/src/services/host-onboarding-draft.ts](../mobile/src/services/host-onboarding-draft.ts) | Mobile Expo | 5 | 0 | 0 | 3 | 0 |
| [F01155 mobile/src/services/host-onboarding-draft.web.ts](../mobile/src/services/host-onboarding-draft.web.ts) | Mobile Expo | 5 | 0 | 0 | 0 | 0 |
| [F01156 mobile/src/services/host-onboarding-upload.ts](../mobile/src/services/host-onboarding-upload.ts) | Mobile Expo | 15 | 0 | 0 | 6 | 3 |
| [F01157 mobile/src/services/host-onboarding-upload.web.ts](../mobile/src/services/host-onboarding-upload.web.ts) | Mobile Expo | 17 | 0 | 0 | 0 | 3 |
| [F01158 mobile/src/services/host-onboarding.ts](../mobile/src/services/host-onboarding.ts) | Mobile Expo | 11 | 0 | 0 | 10 | 1 |
| [F01164 mobile/src/services/host-type-upload.ts](../mobile/src/services/host-type-upload.ts) | Mobile Expo | 4 | 0 | 0 | 3 | 3 |
| [F01165 mobile/src/services/host-type-upload.web.ts](../mobile/src/services/host-type-upload.web.ts) | Mobile Expo | 5 | 0 | 0 | 0 | 3 |
| [F01167 mobile/src/services/host.ts](../mobile/src/services/host.ts) | Mobile Expo | 8 | 0 | 0 | 56 | 2 |
| [F01168 mobile/src/services/loading-manager.ts](../mobile/src/services/loading-manager.ts) | Mobile Expo | 5 | 0 | 0 | 3 | 0 |
| [F01172 mobile/src/services/phone-verification.ts](../mobile/src/services/phone-verification.ts) | Mobile Expo | 8 | 0 | 0 | 1 | 0 |
| [F01181 mobile/src/services/registration-draft.ts](../mobile/src/services/registration-draft.ts) | Mobile Expo | 4 | 0 | 0 | 1 | 0 |
| [F01182 mobile/src/services/registration-draft.web.ts](../mobile/src/services/registration-draft.web.ts) | Mobile Expo | 4 | 0 | 0 | 0 | 0 |
| [F01183 mobile/src/services/registration-upload.ts](../mobile/src/services/registration-upload.ts) | Mobile Expo | 3 | 0 | 0 | 6 | 2 |
| [F01184 mobile/src/services/registration-upload.web.ts](../mobile/src/services/registration-upload.web.ts) | Mobile Expo | 4 | 0 | 0 | 0 | 2 |
| [F01205 mobile/src/services/services-api.ts](../mobile/src/services/services-api.ts) | Mobile Expo | 22 | 0 | 0 | 7 | 3 |
| [F01206 mobile/src/services/services-marketplace.ts](../mobile/src/services/services-marketplace.ts) | Mobile Expo | 21 | 0 | 0 | 12 | 0 |
| [F01209 mobile/src/services/tro-may.ts](../mobile/src/services/tro-may.ts) | Mobile Expo | 13 | 0 | 0 | 2 | 3 |
| [F01210 mobile/src/services/ui-clock.ts](../mobile/src/services/ui-clock.ts) | Mobile Expo | 3 | 0 | 0 | 6 | 0 |
| [F01212 mobile/src/styles.d.ts](../mobile/src/styles.d.ts) | Mobile Expo | 0 | 0 | 0 | 0 | 0 |
| [F01217 mobile/tests/google-sign-in.test.ts](../mobile/tests/google-sign-in.test.ts) | Kiểm thử | 15 | 0 | 0 | 0 | 0 |
| [F01218 mobile/tests/host-onboarding.test.ts](../mobile/tests/host-onboarding.test.ts) | Kiểm thử | 1 | 0 | 0 | 0 | 0 |
| [F01220 mobile/tests/host.test.ts](../mobile/tests/host.test.ts) | Kiểm thử | 12 | 0 | 0 | 0 | 0 |
| [F01221 mobile/tests/loading.test.ts](../mobile/tests/loading.test.ts) | Kiểm thử | 2 | 0 | 0 | 0 | 0 |
| [F01223 mobile/tests/phone-verification.test.ts](../mobile/tests/phone-verification.test.ts) | Kiểm thử | 1 | 0 | 0 | 0 | 0 |
| [F01233 mobile/tests/saved-compare.test.ts](../mobile/tests/saved-compare.test.ts) | Kiểm thử | 11 | 0 | 0 | 0 | 2 |
| [F01235 mobile/tests/services-marketplace.test.ts](../mobile/tests/services-marketplace.test.ts) | Kiểm thử | 11 | 0 | 0 | 0 | 0 |
| [F01238 mobile/tests/tro-may.test.ts](../mobile/tests/tro-may.test.ts) | Kiểm thử | 8 | 0 | 0 | 0 | 0 |
| [F01240 pom.xml](../pom.xml) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F01241 run-local.cmd](../run-local.cmd) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F01248 scripts/performance/run-h2-baseline.ps1](../scripts/performance/run-h2-baseline.ps1) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F01249 scripts/run-local.ps1](../scripts/run-local.ps1) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F01252 scripts/seed-demo-detail-photos.ps1](../scripts/seed-demo-detail-photos.ps1) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F01253 scripts/seed-demo-services.ps1](../scripts/seed-demo-services.ps1) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F01254 scripts/seed-search-demo.ps1](../scripts/seed-search-demo.ps1) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F01255 scripts/start-local-mysql.ps1](../scripts/start-local-mysql.ps1) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F01256 scripts/start-public-tunnel.ps1](../scripts/start-public-tunnel.ps1) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F01257 scripts/stop-local-mysql.ps1](../scripts/stop-local-mysql.ps1) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F01260 sql/host-application-identity.sql](../sql/host-application-identity.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01261 sql/host-identity-back.sql](../sql/host-identity-back.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01262 sql/host-onboarding.sql](../sql/host-onboarding.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01272 sql/migrations/20261114_service_custom_areas.sql](../sql/migrations/20261114_service_custom_areas.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01273 sql/migrations/20261114_service_price_unit.sql](../sql/migrations/20261114_service_price_unit.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01274 sql/migrations/20261114_service_registration_cancellation.sql](../sql/migrations/20261114_service_registration_cancellation.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01275 sql/migrations/20261114_service_requests.sql](../sql/migrations/20261114_service_requests.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01276 sql/migrations/20261118_service_feedback.sql](../sql/migrations/20261118_service_feedback.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01281 sql/migrations/20261125_simplify_service_complaints.sql](../sql/migrations/20261125_simplify_service_complaints.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01286 sql/migrations/20261127_registration_sms_provider.sql](../sql/migrations/20261127_registration_sms_provider.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01315 sql/phone-verification-esms.sql](../sql/phone-verification-esms.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01316 sql/phone-verification.sql](../sql/phone-verification.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01322 sql/seed-services-demo.sql](../sql/seed-services-demo.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01323 sql/seed-services-pending-demo.sql](../sql/seed-services-pending-demo.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01325 sql/upgrade-registration-status.sql](../sql/upgrade-registration-status.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01326 src/main/java/org/hlrcs/HlRcsApplication.java](../src/main/java/org/hlrcs/HlRcsApplication.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 2 |
| [F01327 src/main/java/org/hlrcs/configuration/AutomaticAssignmentConfiguration.java](../src/main/java/org/hlrcs/configuration/AutomaticAssignmentConfiguration.java) | Backend Spring Boot | 3 | 0 | 0 | 0 | 1 |
| [F01328 src/main/java/org/hlrcs/configuration/DataInitializer.java](../src/main/java/org/hlrcs/configuration/DataInitializer.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 8 |
| [F01329 src/main/java/org/hlrcs/configuration/DevelopmentVerificationAssignmentRunner.java](../src/main/java/org/hlrcs/configuration/DevelopmentVerificationAssignmentRunner.java) | Backend Spring Boot | 1 | 0 | 0 | 1 | 3 |
| [F01331 src/main/java/org/hlrcs/configuration/HostApplicationSchema.java](../src/main/java/org/hlrcs/configuration/HostApplicationSchema.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 0 |
| [F01337 src/main/java/org/hlrcs/configuration/RegistrationStatusSchema.java](../src/main/java/org/hlrcs/configuration/RegistrationStatusSchema.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 1 |
| [F01338 src/main/java/org/hlrcs/configuration/ReportStatusSchemaMigration.java](../src/main/java/org/hlrcs/configuration/ReportStatusSchemaMigration.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 1 |
| [F01340 src/main/java/org/hlrcs/configuration/ServiceCategoryInitializer.java](../src/main/java/org/hlrcs/configuration/ServiceCategoryInitializer.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 2 |
| [F01341 src/main/java/org/hlrcs/configuration/VerificationAssignmentSchema.java](../src/main/java/org/hlrcs/configuration/VerificationAssignmentSchema.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 1 |
| [F01343 src/main/java/org/hlrcs/configuration/WebMvcConfig.java](../src/main/java/org/hlrcs/configuration/WebMvcConfig.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 0 |
| [F01360 src/main/java/org/hlrcs/controller/GoogleBrowserSignInController.java](../src/main/java/org/hlrcs/controller/GoogleBrowserSignInController.java) | Backend Spring Boot | 7 | 0 | 6 | 0 | 5 |
| [F01361 src/main/java/org/hlrcs/controller/HostApplicationController.java](../src/main/java/org/hlrcs/controller/HostApplicationController.java) | Backend Spring Boot | 6 | 0 | 6 | 0 | 2 |
| [F01366 src/main/java/org/hlrcs/controller/HostOnboardingController.java](../src/main/java/org/hlrcs/controller/HostOnboardingController.java) | Backend Spring Boot | 7 | 0 | 7 | 0 | 4 |
| [F01383 src/main/java/org/hlrcs/controller/PhoneVerificationController.java](../src/main/java/org/hlrcs/controller/PhoneVerificationController.java) | Backend Spring Boot | 4 | 0 | 3 | 0 | 3 |
| [F01402 src/main/java/org/hlrcs/controller/StaffController.java](../src/main/java/org/hlrcs/controller/StaffController.java) | Backend Spring Boot | 5 | 0 | 5 | 0 | 2 |
| [F01404 src/main/java/org/hlrcs/controller/TestAccessController.java](../src/main/java/org/hlrcs/controller/TestAccessController.java) | Backend Spring Boot | 5 | 0 | 5 | 0 | 1 |
| [F01407 src/main/java/org/hlrcs/development/LocalFrontend.java](../src/main/java/org/hlrcs/development/LocalFrontend.java) | Backend Spring Boot | 2 | 0 | 0 | 1 | 0 |
| [F01408 src/main/java/org/hlrcs/development/LocalMySql.java](../src/main/java/org/hlrcs/development/LocalMySql.java) | Backend Spring Boot | 2 | 0 | 0 | 1 | 0 |
| [F01441 src/main/java/org/hlrcs/dto/request/AccountStatusRequest.java](../src/main/java/org/hlrcs/dto/request/AccountStatusRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01448 src/main/java/org/hlrcs/dto/request/CreateStaffAccountRequest.java](../src/main/java/org/hlrcs/dto/request/CreateStaffAccountRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01450 src/main/java/org/hlrcs/dto/request/GoogleLoginRequest.java](../src/main/java/org/hlrcs/dto/request/GoogleLoginRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01451 src/main/java/org/hlrcs/dto/request/LoginRequest.java](../src/main/java/org/hlrcs/dto/request/LoginRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01455 src/main/java/org/hlrcs/dto/request/RegisterRequest.java](../src/main/java/org/hlrcs/dto/request/RegisterRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01456 src/main/java/org/hlrcs/dto/request/RegistrationOtpRequest.java](../src/main/java/org/hlrcs/dto/request/RegistrationOtpRequest.java) | Backend Spring Boot | 1 | 0 | 0 | 1 | 0 |
| [F01470 src/main/java/org/hlrcs/dto/request/ServiceChangeRequest.java](../src/main/java/org/hlrcs/dto/request/ServiceChangeRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01473 src/main/java/org/hlrcs/dto/request/ServiceResubmissionRequest.java](../src/main/java/org/hlrcs/dto/request/ServiceResubmissionRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01480 src/main/java/org/hlrcs/dto/response/ApiResponse.java](../src/main/java/org/hlrcs/dto/response/ApiResponse.java) | Backend Spring Boot | 3 | 0 | 0 | 66 | 0 |
| [F01492 src/main/java/org/hlrcs/dto/response/StaffResponse.java](../src/main/java/org/hlrcs/dto/response/StaffResponse.java) | Backend Spring Boot | 0 | 0 | 0 | 0 | 1 |
| [F01495 src/main/java/org/hlrcs/entity/Amenity.java](../src/main/java/org/hlrcs/entity/Amenity.java) | Backend Spring Boot | 0 | 0 | 0 | 0 | 0 |
| [F01500 src/main/java/org/hlrcs/entity/Capability.java](../src/main/java/org/hlrcs/entity/Capability.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01516 src/main/java/org/hlrcs/entity/Feedback.java](../src/main/java/org/hlrcs/entity/Feedback.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01517 src/main/java/org/hlrcs/entity/HostApplication.java](../src/main/java/org/hlrcs/entity/HostApplication.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01518 src/main/java/org/hlrcs/entity/HostApplicationIdentity.java](../src/main/java/org/hlrcs/entity/HostApplicationIdentity.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01533 src/main/java/org/hlrcs/entity/PhoneVerification.java](../src/main/java/org/hlrcs/entity/PhoneVerification.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01552 src/main/java/org/hlrcs/entity/RegistrationOtp.java](../src/main/java/org/hlrcs/entity/RegistrationOtp.java) | Backend Spring Boot | 1 | 0 | 0 | 3 | 2 |
| [F01555 src/main/java/org/hlrcs/entity/Report.java](../src/main/java/org/hlrcs/entity/Report.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 2 |
| [F01574 src/main/java/org/hlrcs/entity/Service.java](../src/main/java/org/hlrcs/entity/Service.java) | Backend Spring Boot | 0 | 0 | 0 | 106 | 0 |
| [F01575 src/main/java/org/hlrcs/entity/ServiceCategory.java](../src/main/java/org/hlrcs/entity/ServiceCategory.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01579 src/main/java/org/hlrcs/entity/ServiceImage.java](../src/main/java/org/hlrcs/entity/ServiceImage.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01585 src/main/java/org/hlrcs/entity/User.java](../src/main/java/org/hlrcs/entity/User.java) | Backend Spring Boot | 0 | 0 | 0 | 30 | 2 |
| [F01586 src/main/java/org/hlrcs/entity/UserCapability.java](../src/main/java/org/hlrcs/entity/UserCapability.java) | Backend Spring Boot | 0 | 0 | 0 | 4 | 0 |
| [F01589 src/main/java/org/hlrcs/entity/VerificationAssignmentQueue.java](../src/main/java/org/hlrcs/entity/VerificationAssignmentQueue.java) | Backend Spring Boot | 1 | 0 | 0 | 1 | 0 |
| [F01592 src/main/java/org/hlrcs/entity/Wishlist.java](../src/main/java/org/hlrcs/entity/Wishlist.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01596 src/main/java/org/hlrcs/entity/enums/MediaType.java](../src/main/java/org/hlrcs/entity/enums/MediaType.java) | Backend Spring Boot | 0 | 0 | 0 | 35 | 0 |
| [F01599 src/main/java/org/hlrcs/entity/enums/RegistrationStatus.java](../src/main/java/org/hlrcs/entity/enums/RegistrationStatus.java) | Backend Spring Boot | 0 | 0 | 0 | 26 | 0 |
| [F01600 src/main/java/org/hlrcs/entity/enums/ReportStatus.java](../src/main/java/org/hlrcs/entity/enums/ReportStatus.java) | Backend Spring Boot | 0 | 0 | 0 | 5 | 0 |
| [F01601 src/main/java/org/hlrcs/entity/enums/ReportTargetType.java](../src/main/java/org/hlrcs/entity/enums/ReportTargetType.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01604 src/main/java/org/hlrcs/entity/enums/UserRole.java](../src/main/java/org/hlrcs/entity/enums/UserRole.java) | Backend Spring Boot | 0 | 0 | 0 | 39 | 0 |
| [F01605 src/main/java/org/hlrcs/entity/enums/UserStatus.java](../src/main/java/org/hlrcs/entity/enums/UserStatus.java) | Backend Spring Boot | 0 | 0 | 0 | 47 | 0 |
| [F01606 src/main/java/org/hlrcs/exception/AppException.java](../src/main/java/org/hlrcs/exception/AppException.java) | Backend Spring Boot | 3 | 0 | 0 | 80 | 0 |
| [F01607 src/main/java/org/hlrcs/exception/BadRequestException.java](../src/main/java/org/hlrcs/exception/BadRequestException.java) | Backend Spring Boot | 1 | 0 | 0 | 65 | 0 |
| [F01608 src/main/java/org/hlrcs/exception/FieldValidationException.java](../src/main/java/org/hlrcs/exception/FieldValidationException.java) | Backend Spring Boot | 2 | 0 | 0 | 13 | 0 |
| [F01609 src/main/java/org/hlrcs/exception/GlobalExceptionHandler.java](../src/main/java/org/hlrcs/exception/GlobalExceptionHandler.java) | Backend Spring Boot | 13 | 0 | 0 | 0 | 1 |
| [F01610 src/main/java/org/hlrcs/exception/ResourceNotFoundException.java](../src/main/java/org/hlrcs/exception/ResourceNotFoundException.java) | Backend Spring Boot | 1 | 0 | 0 | 32 | 0 |
| [F01625 src/main/java/org/hlrcs/repository/CapabilityRepository.java](../src/main/java/org/hlrcs/repository/CapabilityRepository.java) | Backend Spring Boot | 2 | 0 | 0 | 4 | 1 |
| [F01641 src/main/java/org/hlrcs/repository/FeedbackRepository.java](../src/main/java/org/hlrcs/repository/FeedbackRepository.java) | Backend Spring Boot | 4 | 0 | 0 | 1 | 1 |
| [F01642 src/main/java/org/hlrcs/repository/HostApplicationIdentityRepository.java](../src/main/java/org/hlrcs/repository/HostApplicationIdentityRepository.java) | Backend Spring Boot | 1 | 0 | 0 | 3 | 1 |
| [F01643 src/main/java/org/hlrcs/repository/HostApplicationRepository.java](../src/main/java/org/hlrcs/repository/HostApplicationRepository.java) | Backend Spring Boot | 4 | 0 | 0 | 8 | 1 |
| [F01657 src/main/java/org/hlrcs/repository/PhoneVerificationRepository.java](../src/main/java/org/hlrcs/repository/PhoneVerificationRepository.java) | Backend Spring Boot | 0 | 0 | 0 | 0 | 1 |
| [F01676 src/main/java/org/hlrcs/repository/RegistrationOtpRepository.java](../src/main/java/org/hlrcs/repository/RegistrationOtpRepository.java) | Backend Spring Boot | 2 | 0 | 0 | 2 | 1 |
| [F01679 src/main/java/org/hlrcs/repository/ReportRepository.java](../src/main/java/org/hlrcs/repository/ReportRepository.java) | Backend Spring Boot | 17 | 0 | 0 | 6 | 4 |
| [F01695 src/main/java/org/hlrcs/repository/ServiceCategoryRepository.java](../src/main/java/org/hlrcs/repository/ServiceCategoryRepository.java) | Backend Spring Boot | 1 | 0 | 0 | 3 | 1 |
| [F01701 src/main/java/org/hlrcs/repository/ServiceRepository.java](../src/main/java/org/hlrcs/repository/ServiceRepository.java) | Backend Spring Boot | 6 | 0 | 0 | 7 | 1 |
| [F01704 src/main/java/org/hlrcs/repository/UserCapabilityRepository.java](../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java) | Backend Spring Boot | 3 | 0 | 0 | 8 | 1 |
| [F01708 src/main/java/org/hlrcs/repository/VerificationAssignmentQueueRepository.java](../src/main/java/org/hlrcs/repository/VerificationAssignmentQueueRepository.java) | Backend Spring Boot | 1 | 0 | 0 | 1 | 1 |
| [F01711 src/main/java/org/hlrcs/repository/WishlistRepository.java](../src/main/java/org/hlrcs/repository/WishlistRepository.java) | Backend Spring Boot | 6 | 0 | 0 | 3 | 1 |
| [F01727 src/main/java/org/hlrcs/service/AutomaticVerificationAssignment.java](../src/main/java/org/hlrcs/service/AutomaticVerificationAssignment.java) | Backend Spring Boot | 5 | 0 | 0 | 2 | 7 |
| [F01728 src/main/java/org/hlrcs/service/AvailabilityFreshness.java](../src/main/java/org/hlrcs/service/AvailabilityFreshness.java) | Backend Spring Boot | 4 | 0 | 0 | 0 | 0 |
| [F01757 src/main/java/org/hlrcs/service/ConditionalRead.java](../src/main/java/org/hlrcs/service/ConditionalRead.java) | Backend Spring Boot | 1 | 0 | 0 | 2 | 1 |
| [F01765 src/main/java/org/hlrcs/service/DevelopmentVerificationAssignments.java](../src/main/java/org/hlrcs/service/DevelopmentVerificationAssignments.java) | Backend Spring Boot | 1 | 0 | 0 | 4 | 7 |
| [F01766 src/main/java/org/hlrcs/service/EsmsSmsClient.java](../src/main/java/org/hlrcs/service/EsmsSmsClient.java) | Backend Spring Boot | 7 | 0 | 0 | 7 | 1 |
| [F01772 src/main/java/org/hlrcs/service/GoogleBrowserSignIn.java](../src/main/java/org/hlrcs/service/GoogleBrowserSignIn.java) | Backend Spring Boot | 12 | 0 | 0 | 2 | 4 |
| [F01773 src/main/java/org/hlrcs/service/HostApplicationService.java](../src/main/java/org/hlrcs/service/HostApplicationService.java) | Backend Spring Boot | 10 | 0 | 0 | 4 | 8 |
| [F01775 src/main/java/org/hlrcs/service/HostIdentityImages.java](../src/main/java/org/hlrcs/service/HostIdentityImages.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 1 |
| [F01776 src/main/java/org/hlrcs/service/HostOnboardingService.java](../src/main/java/org/hlrcs/service/HostOnboardingService.java) | Backend Spring Boot | 7 | 0 | 0 | 2 | 10 |
| [F01790 src/main/java/org/hlrcs/service/LandlordIdentityReader.java](../src/main/java/org/hlrcs/service/LandlordIdentityReader.java) | Backend Spring Boot | 6 | 0 | 0 | 1 | 9 |
| [F01795 src/main/java/org/hlrcs/service/NestHubBrandLogoRenderer.java](../src/main/java/org/hlrcs/service/NestHubBrandLogoRenderer.java) | Backend Spring Boot | 3 | 0 | 0 | 0 | 0 |
| [F01805 src/main/java/org/hlrcs/service/PhoneVerificationService.java](../src/main/java/org/hlrcs/service/PhoneVerificationService.java) | Backend Spring Boot | 9 | 0 | 0 | 2 | 3 |
| [F01829 src/main/java/org/hlrcs/service/RegistrationContact.java](../src/main/java/org/hlrcs/service/RegistrationContact.java) | Backend Spring Boot | 5 | 0 | 0 | 3 | 1 |
| [F01830 src/main/java/org/hlrcs/service/RegistrationEditPolicy.java](../src/main/java/org/hlrcs/service/RegistrationEditPolicy.java) | Backend Spring Boot | 7 | 0 | 0 | 0 | 3 |
| [F01831 src/main/java/org/hlrcs/service/RegistrationOtpSender.java](../src/main/java/org/hlrcs/service/RegistrationOtpSender.java) | Backend Spring Boot | 5 | 0 | 0 | 4 | 1 |
| [F01832 src/main/java/org/hlrcs/service/RegistrationOtpService.java](../src/main/java/org/hlrcs/service/RegistrationOtpService.java) | Backend Spring Boot | 8 | 0 | 0 | 4 | 8 |
| [F01847 src/main/java/org/hlrcs/service/SearchOrigin.java](../src/main/java/org/hlrcs/service/SearchOrigin.java) | Backend Spring Boot | 5 | 0 | 0 | 2 | 1 |
| [F01854 src/main/java/org/hlrcs/service/ServiceIdentityPolicy.java](../src/main/java/org/hlrcs/service/ServiceIdentityPolicy.java) | Backend Spring Boot | 4 | 0 | 0 | 0 | 2 |
| [F01855 src/main/java/org/hlrcs/service/ServicePublicationService.java](../src/main/java/org/hlrcs/service/ServicePublicationService.java) | Backend Spring Boot | 2 | 0 | 0 | 9 | 4 |
| [F01862 src/main/java/org/hlrcs/service/SingleDueWakeup.java](../src/main/java/org/hlrcs/service/SingleDueWakeup.java) | Backend Spring Boot | 4 | 0 | 0 | 3 | 0 |
| [F01863 src/main/java/org/hlrcs/service/StaffAccountService.java](../src/main/java/org/hlrcs/service/StaffAccountService.java) | Backend Spring Boot | 3 | 0 | 0 | 1 | 11 |
| [F01864 src/main/java/org/hlrcs/service/StaffCredentialsDelivery.java](../src/main/java/org/hlrcs/service/StaffCredentialsDelivery.java) | Backend Spring Boot | 2 | 0 | 0 | 1 | 3 |
| [F01865 src/main/java/org/hlrcs/service/StaffService.java](../src/main/java/org/hlrcs/service/StaffService.java) | Backend Spring Boot | 12 | 0 | 0 | 4 | 19 |
| [F01879 src/main/java/org/hlrcs/service/sheets/GoogleSheetClient.java](../src/main/java/org/hlrcs/service/sheets/GoogleSheetClient.java) | Backend Spring Boot | 17 | 0 | 0 | 5 | 2 |
| [F01880 src/main/resources/application-mobile.properties](../src/main/resources/application-mobile.properties) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F01881 src/main/resources/application.properties](../src/main/resources/application.properties) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F01882 src/main/resources/google-mobile/sign-in.html](../src/main/resources/google-mobile/sign-in.html) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F01883 src/main/resources/google-mobile/sign-in.js](../src/main/resources/google-mobile/sign-in.js) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F01886 src/test/java/org/hlrcs/AutomaticVerificationAssignmentTests.java](../src/test/java/org/hlrcs/AutomaticVerificationAssignmentTests.java) | Kiểm thử | 13 | 0 | 0 | 0 | 4 |
| [F01887 src/test/java/org/hlrcs/AvailabilityConfirmationTests.java](../src/test/java/org/hlrcs/AvailabilityConfirmationTests.java) | Kiểm thử | 11 | 0 | 0 | 0 | 1 |
| [F01907 src/test/java/org/hlrcs/DevelopmentVerificationAssignmentGateTests.java](../src/test/java/org/hlrcs/DevelopmentVerificationAssignmentGateTests.java) | Kiểm thử | 1 | 0 | 0 | 0 | 2 |
| [F01912 src/test/java/org/hlrcs/HlRcsApplicationTests.java](../src/test/java/org/hlrcs/HlRcsApplicationTests.java) | Kiểm thử | 16 | 0 | 0 | 0 | 0 |
| [F01923 src/test/java/org/hlrcs/PhoneVerificationTests.java](../src/test/java/org/hlrcs/PhoneVerificationTests.java) | Kiểm thử | 13 | 0 | 0 | 0 | 1 |
| [F01929 src/test/java/org/hlrcs/RegistrationSmsTests.java](../src/test/java/org/hlrcs/RegistrationSmsTests.java) | Kiểm thử | 13 | 0 | 0 | 0 | 6 |
| [F01937 src/test/java/org/hlrcs/SharedVerificationQueueTests.java](../src/test/java/org/hlrcs/SharedVerificationQueueTests.java) | Kiểm thử | 11 | 0 | 0 | 0 | 4 |
| [F01948 src/test/java/org/hlrcs/service/AvailabilityFreshnessTests.java](../src/test/java/org/hlrcs/service/AvailabilityFreshnessTests.java) | Kiểm thử | 2 | 0 | 0 | 0 | 0 |
| [F01973 src/test/java/org/hlrcs/service/GoogleBrowserSignInTests.java](../src/test/java/org/hlrcs/service/GoogleBrowserSignInTests.java) | Kiểm thử | 2 | 0 | 0 | 0 | 4 |
| [F01974 src/test/java/org/hlrcs/service/HostIdentityImagesTests.java](../src/test/java/org/hlrcs/service/HostIdentityImagesTests.java) | Kiểm thử | 3 | 0 | 0 | 0 | 1 |
| [F01987 src/test/java/org/hlrcs/service/ServiceOwnerRemovalTest.java](../src/test/java/org/hlrcs/service/ServiceOwnerRemovalTest.java) | Kiểm thử | 4 | 0 | 0 | 0 | 5 |
| [F01988 src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java) | Kiểm thử | 23 | 0 | 0 | 0 | 7 |
| [F01992 src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java) | Kiểm thử | 28 | 0 | 0 | 0 | 19 |
| [F01994 src/test/java/org/hlrcs/service/SingleDueWakeupTests.java](../src/test/java/org/hlrcs/service/SingleDueWakeupTests.java) | Kiểm thử | 4 | 0 | 0 | 0 | 0 |
| [F01998 src/test/java/org/hlrcs/service/sheets/GoogleSheetClientTests.java](../src/test/java/org/hlrcs/service/sheets/GoogleSheetClientTests.java) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F01999 src/test/resources/application-test.properties](../src/test/resources/application-test.properties) | Kiểm thử | 0 | 0 | 0 | 0 | 0 |

## M05 · Nhà trọ, phòng và tìm kiếm

| ID và nguồn | Phạm vi | Hàm | UI | API Spring | Tham chiếu đến | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [F00027 frontend/mobile-property-map.html](../frontend/mobile-property-map.html) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00036 frontend/scripts/check-accommodation-map.cjs](../frontend/scripts/check-accommodation-map.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00048 frontend/scripts/check-favorites.cjs](../frontend/scripts/check-favorites.cjs) | Cấu hình và vận hành | 5 | 0 | 0 | 0 | 0 |
| [F00051 frontend/scripts/check-google-map-failure.cjs](../frontend/scripts/check-google-map-failure.cjs) | Cấu hình và vận hành | 22 | 0 | 0 | 0 | 0 |
| [F00052 frontend/scripts/check-google-maps.cjs](../frontend/scripts/check-google-maps.cjs) | Cấu hình và vận hành | 36 | 0 | 0 | 0 | 0 |
| [F00063 frontend/scripts/check-host-property.cjs](../frontend/scripts/check-host-property.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00065 frontend/scripts/check-host-room-types.cjs](../frontend/scripts/check-host-room-types.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00066 frontend/scripts/check-host-rooms.cjs](../frontend/scripts/check-host-rooms.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00070 frontend/scripts/check-map-animate.cjs](../frontend/scripts/check-map-animate.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00071 frontend/scripts/check-map-portals.cjs](../frontend/scripts/check-map-portals.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00072 frontend/scripts/check-map-step-navigation.cjs](../frontend/scripts/check-map-step-navigation.cjs) | Cấu hình và vận hành | 15 | 0 | 0 | 0 | 0 |
| [F00083 frontend/scripts/check-property-application-status.cjs](../frontend/scripts/check-property-application-status.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00084 frontend/scripts/check-property-area-autofill.cjs](../frontend/scripts/check-property-area-autofill.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00085 frontend/scripts/check-property-assignment-ui.cjs](../frontend/scripts/check-property-assignment-ui.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00086 frontend/scripts/check-property-context.cjs](../frontend/scripts/check-property-context.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00087 frontend/scripts/check-property-edit.cjs](../frontend/scripts/check-property-edit.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00088 frontend/scripts/check-property-identity-reuse.cjs](../frontend/scripts/check-property-identity-reuse.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00090 frontend/scripts/check-property-portfolio.cjs](../frontend/scripts/check-property-portfolio.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00091 frontend/scripts/check-property-queue-default.cjs](../frontend/scripts/check-property-queue-default.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00092 frontend/scripts/check-property-registration-wizard.cjs](../frontend/scripts/check-property-registration-wizard.cjs) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F00093 frontend/scripts/check-property-registration.cjs](../frontend/scripts/check-property-registration.cjs) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F00094 frontend/scripts/check-property-reverification.cjs](../frontend/scripts/check-property-reverification.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00095 frontend/scripts/check-property-writing.cjs](../frontend/scripts/check-property-writing.cjs) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F00101 frontend/scripts/check-room-bulk-status.cjs](../frontend/scripts/check-room-bulk-status.cjs) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F00102 frontend/scripts/check-room-comparison.cjs](../frontend/scripts/check-room-comparison.cjs) | Cấu hình và vận hành | 4 | 0 | 0 | 0 | 0 |
| [F00103 frontend/scripts/check-room-confirmation.cjs](../frontend/scripts/check-room-confirmation.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00104 frontend/scripts/check-room-modals.cjs](../frontend/scripts/check-room-modals.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00105 frontend/scripts/check-room-publication.cjs](../frontend/scripts/check-room-publication.cjs) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F00106 frontend/scripts/check-room-type-amenities.cjs](../frontend/scripts/check-room-type-amenities.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00107 frontend/scripts/check-room-type-crud.cjs](../frontend/scripts/check-room-type-crud.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00108 frontend/scripts/check-room-type-detail-layout.cjs](../frontend/scripts/check-room-type-detail-layout.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00109 frontend/scripts/check-room-type-excel.cjs](../frontend/scripts/check-room-type-excel.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00110 frontend/scripts/check-room-type-wizard.cjs](../frontend/scripts/check-room-type-wizard.cjs) | Cấu hình và vận hành | 7 | 0 | 0 | 0 | 0 |
| [F00114 frontend/scripts/check-search-map-redesign.cjs](../frontend/scripts/check-search-map-redesign.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00137 frontend/src/components/AccommodationCard.jsx](../frontend/src/components/AccommodationCard.jsx) | Web React | 3 | 4 | 0 | 1 | 2 |
| [F00138 frontend/src/components/AccommodationGallery.jsx](../frontend/src/components/AccommodationGallery.jsx) | Web React | 3 | 8 | 0 | 0 | 1 |
| [F00139 frontend/src/components/AccommodationMap.jsx](../frontend/src/components/AccommodationMap.jsx) | Web React | 24 | 21 | 0 | 6 | 10 |
| [F00140 frontend/src/components/AccommodationRecommendations.jsx](../frontend/src/components/AccommodationRecommendations.jsx) | Web React | 5 | 8 | 0 | 0 | 11 |
| [F00141 frontend/src/components/AccommodationResults.jsx](../frontend/src/components/AccommodationResults.jsx) | Web React | 1 | 1 | 0 | 0 | 1 |
| [F00142 frontend/src/components/AccommodationReviews.jsx](../frontend/src/components/AccommodationReviews.jsx) | Web React | 1 | 0 | 0 | 0 | 1 |
| [F00177 frontend/src/components/GoogleRoomMap.jsx](../frontend/src/components/GoogleRoomMap.jsx) | Web React | 16 | 11 | 0 | 1 | 2 |
| [F00194 frontend/src/components/HostPropertyRegistration.jsx](../frontend/src/components/HostPropertyRegistration.jsx) | Web React | 1 | 1 | 0 | 0 | 0 |
| [F00195 frontend/src/components/HostPropertySelector.jsx](../frontend/src/components/HostPropertySelector.jsx) | Web React | 1 | 3 | 0 | 0 | 1 |
| [F00200 frontend/src/components/MultiFloorRoomSetup.jsx](../frontend/src/components/MultiFloorRoomSetup.jsx) | Web React | 39 | 59 | 0 | 1 | 9 |
| [F00201 frontend/src/components/NearbyMapPlaces.jsx](../frontend/src/components/NearbyMapPlaces.jsx) | Web React | 5 | 9 | 0 | 2 | 3 |
| [F00203 frontend/src/components/OpenStreetPropertyMap.jsx](../frontend/src/components/OpenStreetPropertyMap.jsx) | Web React | 2 | 4 | 0 | 1 | 3 |
| [F00209 frontend/src/components/PropertyAddressLookup.jsx](../frontend/src/components/PropertyAddressLookup.jsx) | Web React | 11 | 8 | 0 | 2 | 8 |
| [F00210 frontend/src/components/PropertyCardCover.jsx](../frontend/src/components/PropertyCardCover.jsx) | Web React | 1 | 1 | 0 | 0 | 1 |
| [F00211 frontend/src/components/PropertyDescriptionAssist.jsx](../frontend/src/components/PropertyDescriptionAssist.jsx) | Web React | 2 | 3 | 0 | 2 | 3 |
| [F00213 frontend/src/components/PropertyPhotoGuide.jsx](../frontend/src/components/PropertyPhotoGuide.jsx) | Web React | 1 | 0 | 0 | 2 | 1 |
| [F00214 frontend/src/components/PropertyTypeField.jsx](../frontend/src/components/PropertyTypeField.jsx) | Web React | 1 | 2 | 0 | 2 | 1 |
| [F00215 frontend/src/components/PublicPropertyCard.jsx](../frontend/src/components/PublicPropertyCard.jsx) | Web React | 4 | 9 | 0 | 1 | 6 |
| [F00220 frontend/src/components/RoomBatchSetup.jsx](../frontend/src/components/RoomBatchSetup.jsx) | Web React | 17 | 34 | 0 | 1 | 3 |
| [F00226 frontend/src/components/RoomDetailModal.jsx](../frontend/src/components/RoomDetailModal.jsx) | Web React | 2 | 13 | 0 | 1 | 11 |
| [F00227 frontend/src/components/RoomEditorModal.jsx](../frontend/src/components/RoomEditorModal.jsx) | Web React | 6 | 5 | 0 | 1 | 7 |
| [F00228 frontend/src/components/RoomLeaseFields.jsx](../frontend/src/components/RoomLeaseFields.jsx) | Web React | 1 | 1 | 0 | 0 | 0 |
| [F00229 frontend/src/components/RoomPublicationPage.jsx](../frontend/src/components/RoomPublicationPage.jsx) | Web React | 3 | 5 | 0 | 1 | 4 |
| [F00230 frontend/src/components/RoomStatusModal.jsx](../frontend/src/components/RoomStatusModal.jsx) | Web React | 21 | 32 | 0 | 1 | 10 |
| [F00232 frontend/src/components/RoomTypeAmenityTags.jsx](../frontend/src/components/RoomTypeAmenityTags.jsx) | Web React | 9 | 7 | 0 | 0 | 2 |
| [F00233 frontend/src/components/RoomTypeCreateModal.jsx](../frontend/src/components/RoomTypeCreateModal.jsx) | Web React | 23 | 18 | 0 | 2 | 12 |
| [F00234 frontend/src/components/RoomTypeDetailModal.jsx](../frontend/src/components/RoomTypeDetailModal.jsx) | Web React | 1 | 8 | 0 | 1 | 8 |
| [F00235 frontend/src/components/RoomTypeExcelImportModal.jsx](../frontend/src/components/RoomTypeExcelImportModal.jsx) | Web React | 3 | 5 | 0 | 1 | 4 |
| [F00236 frontend/src/components/RoomTypePhoto.jsx](../frontend/src/components/RoomTypePhoto.jsx) | Web React | 1 | 1 | 0 | 3 | 1 |
| [F00324 frontend/src/components/detail/PropertyRoomTypes.jsx](../frontend/src/components/detail/PropertyRoomTypes.jsx) | Web React | 1 | 1 | 0 | 1 | 5 |
| [F00326 frontend/src/components/favorites/RoomFavoriteCard.jsx](../frontend/src/components/favorites/RoomFavoriteCard.jsx) | Web React | 1 | 5 | 0 | 1 | 7 |
| [F00367 frontend/src/components/property-application/ApplicationActions.jsx](../frontend/src/components/property-application/ApplicationActions.jsx) | Web React | 1 | 6 | 0 | 1 | 2 |
| [F00368 frontend/src/components/property-application/ApplicationDetailDrawer.jsx](../frontend/src/components/property-application/ApplicationDetailDrawer.jsx) | Web React | 2 | 6 | 0 | 1 | 4 |
| [F00369 frontend/src/components/property-application/ApplicationInformationCard.jsx](../frontend/src/components/property-application/ApplicationInformationCard.jsx) | Web React | 1 | 0 | 0 | 1 | 2 |
| [F00370 frontend/src/components/property-application/ApplicationNextSteps.jsx](../frontend/src/components/property-application/ApplicationNextSteps.jsx) | Web React | 1 | 0 | 0 | 1 | 0 |
| [F00371 frontend/src/components/property-application/ApplicationReviewProgress.jsx](../frontend/src/components/property-application/ApplicationReviewProgress.jsx) | Web React | 1 | 0 | 0 | 1 | 1 |
| [F00372 frontend/src/components/property-application/ApplicationStatusBadge.jsx](../frontend/src/components/property-application/ApplicationStatusBadge.jsx) | Web React | 1 | 0 | 0 | 3 | 1 |
| [F00374 frontend/src/components/property-application/PropertyApplicationStatusPage.jsx](../frontend/src/components/property-application/PropertyApplicationStatusPage.jsx) | Web React | 7 | 15 | 0 | 2 | 12 |
| [F00375 frontend/src/components/property-registration/FieldWrapper.jsx](../frontend/src/components/property-registration/FieldWrapper.jsx) | Web React | 1 | 0 | 0 | 3 | 1 |
| [F00376 frontend/src/components/property-registration/PropertyAmenitiesStep.jsx](../frontend/src/components/property-registration/PropertyAmenitiesStep.jsx) | Web React | 3 | 5 | 0 | 1 | 2 |
| [F00377 frontend/src/components/property-registration/PropertyBasicInfoStep.jsx](../frontend/src/components/property-registration/PropertyBasicInfoStep.jsx) | Web React | 1 | 2 | 0 | 1 | 3 |
| [F00378 frontend/src/components/property-registration/PropertyImagesStep.jsx](../frontend/src/components/property-registration/PropertyImagesStep.jsx) | Web React | 3 | 19 | 0 | 1 | 3 |
| [F00380 frontend/src/components/property-registration/PropertyReviewStep.jsx](../frontend/src/components/property-registration/PropertyReviewStep.jsx) | Web React | 3 | 12 | 0 | 1 | 5 |
| [F00381 frontend/src/components/property-registration/PropertyVerificationStep.jsx](../frontend/src/components/property-registration/PropertyVerificationStep.jsx) | Web React | 3 | 6 | 0 | 1 | 4 |
| [F00382 frontend/src/components/property-registration/RegistrationHelpPanel.jsx](../frontend/src/components/property-registration/RegistrationHelpPanel.jsx) | Web React | 1 | 0 | 0 | 1 | 1 |
| [F00383 frontend/src/components/property-registration/RegistrationProgress.jsx](../frontend/src/components/property-registration/RegistrationProgress.jsx) | Web React | 1 | 1 | 0 | 1 | 1 |
| [F00384 frontend/src/components/property-registration/RegistrationWizard.jsx](../frontend/src/components/property-registration/RegistrationWizard.jsx) | Web React | 23 | 19 | 0 | 1 | 15 |
| [F00385 frontend/src/components/property-registration/WizardNavigation.jsx](../frontend/src/components/property-registration/WizardNavigation.jsx) | Web React | 1 | 2 | 0 | 1 | 2 |
| [F00441 frontend/src/context/FavoritesContext.jsx](../frontend/src/context/FavoritesContext.jsx) | Web React | 13 | 0 | 0 | 7 | 2 |
| [F00447 frontend/src/fixtures/mockRooms.js](../frontend/src/fixtures/mockRooms.js) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00450 frontend/src/hooks/useAccommodations.js](../frontend/src/hooks/useAccommodations.js) | Web React | 5 | 0 | 0 | 2 | 3 |
| [F00458 frontend/src/mobile-property-map.jsx](../frontend/src/mobile-property-map.jsx) | Web React | 4 | 2 | 0 | 0 | 5 |
| [F00459 frontend/src/mobile-search-map.jsx](../frontend/src/mobile-search-map.jsx) | Web React | 10 | 5 | 0 | 1 | 5 |
| [F00485 frontend/src/pages/host/HostPropertyCreatePage.jsx](../frontend/src/pages/host/HostPropertyCreatePage.jsx) | Web React | 7 | 7 | 0 | 2 | 9 |
| [F00486 frontend/src/pages/host/HostPropertyEditForm.jsx](../frontend/src/pages/host/HostPropertyEditForm.jsx) | Web React | 13 | 27 | 0 | 3 | 15 |
| [F00487 frontend/src/pages/host/HostPropertyEditPage.jsx](../frontend/src/pages/host/HostPropertyEditPage.jsx) | Web React | 0 | 0 | 0 | 1 | 1 |
| [F00488 frontend/src/pages/host/HostPropertyPage.jsx](../frontend/src/pages/host/HostPropertyPage.jsx) | Web React | 21 | 32 | 0 | 1 | 17 |
| [F00489 frontend/src/pages/host/HostRoomSheetPage.jsx](../frontend/src/pages/host/HostRoomSheetPage.jsx) | Web React | 18 | 42 | 0 | 1 | 5 |
| [F00490 frontend/src/pages/host/HostRoomTypesPage.jsx](../frontend/src/pages/host/HostRoomTypesPage.jsx) | Web React | 21 | 38 | 0 | 1 | 20 |
| [F00491 frontend/src/pages/host/HostRoomsPage.jsx](../frontend/src/pages/host/HostRoomsPage.jsx) | Web React | 30 | 64 | 0 | 1 | 28 |
| [F00500 frontend/src/pages/public/AccommodationDetailPage.jsx](../frontend/src/pages/public/AccommodationDetailPage.jsx) | Web React | 6 | 23 | 0 | 1 | 18 |
| [F00506 frontend/src/pages/public/FavoritesPage.jsx](../frontend/src/pages/public/FavoritesPage.jsx) | Web React | 12 | 15 | 0 | 1 | 16 |
| [F00512 frontend/src/pages/public/RoomComparisonPage.jsx](../frontend/src/pages/public/RoomComparisonPage.jsx) | Web React | 22 | 25 | 0 | 1 | 17 |
| [F00530 frontend/src/pages/staff/StaffPropertyVerificationDetailPage.jsx](../frontend/src/pages/staff/StaffPropertyVerificationDetailPage.jsx) | Web React | 9 | 17 | 0 | 1 | 18 |
| [F00531 frontend/src/pages/staff/StaffPropertyVerificationsPage.jsx](../frontend/src/pages/staff/StaffPropertyVerificationsPage.jsx) | Web React | 5 | 7 | 0 | 1 | 7 |
| [F00544 frontend/src/services/accommodation-detail.js](../frontend/src/services/accommodation-detail.js) | Web React | 5 | 0 | 0 | 11 | 0 |
| [F00545 frontend/src/services/accommodations.js](../frontend/src/services/accommodations.js) | Web React | 8 | 0 | 0 | 13 | 3 |
| [F00566 frontend/src/services/favorites.js](../frontend/src/services/favorites.js) | Web React | 10 | 0 | 0 | 5 | 2 |
| [F00567 frontend/src/services/google-maps.js](../frontend/src/services/google-maps.js) | Web React | 4 | 0 | 0 | 2 | 0 |
| [F00571 frontend/src/services/host-property-list.js](../frontend/src/services/host-property-list.js) | Web React | 4 | 0 | 0 | 2 | 0 |
| [F00574 frontend/src/services/map-clustering.js](../frontend/src/services/map-clustering.js) | Web React | 5 | 0 | 0 | 2 | 1 |
| [F00576 frontend/src/services/map-provider.js](../frontend/src/services/map-provider.js) | Web React | 4 | 0 | 0 | 7 | 0 |
| [F00580 frontend/src/services/mobile-search-map-bridge.js](../frontend/src/services/mobile-search-map-bridge.js) | Web React | 12 | 0 | 0 | 1 | 0 |
| [F00588 frontend/src/services/property-edit.js](../frontend/src/services/property-edit.js) | Web React | 3 | 0 | 0 | 2 | 1 |
| [F00590 frontend/src/services/property-registration.js](../frontend/src/services/property-registration.js) | Web React | 17 | 0 | 0 | 36 | 0 |
| [F00591 frontend/src/services/property-writing.js](../frontend/src/services/property-writing.js) | Web React | 8 | 0 | 0 | 3 | 2 |
| [F00602 frontend/src/services/room-batch.js](../frontend/src/services/room-batch.js) | Web React | 19 | 0 | 0 | 4 | 0 |
| [F00604 frontend/src/services/room-comparison.js](../frontend/src/services/room-comparison.js) | Web React | 38 | 0 | 0 | 8 | 9 |
| [F00606 frontend/src/services/room-layout.js](../frontend/src/services/room-layout.js) | Web React | 9 | 0 | 0 | 2 | 0 |
| [F00607 frontend/src/services/room-sheet.js](../frontend/src/services/room-sheet.js) | Web React | 10 | 0 | 0 | 1 | 1 |
| [F00608 frontend/src/services/room-tenancies.js](../frontend/src/services/room-tenancies.js) | Web React | 6 | 0 | 0 | 1 | 1 |
| [F00609 frontend/src/services/room-type-excel.js](../frontend/src/services/room-type-excel.js) | Web React | 7 | 0 | 0 | 3 | 3 |
| [F00610 frontend/src/services/room-type-writing.js](../frontend/src/services/room-type-writing.js) | Web React | 2 | 0 | 0 | 1 | 2 |
| [F00611 frontend/src/services/room-types.js](../frontend/src/services/room-types.js) | Web React | 6 | 0 | 0 | 62 | 1 |
| [F00613 frontend/src/services/rooms.js](../frontend/src/services/rooms.js) | Web React | 8 | 0 | 0 | 29 | 0 |
| [F00639 frontend/src/styles/accommodation-detail.css](../frontend/src/styles/accommodation-detail.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00640 frontend/src/styles/accommodation-map.css](../frontend/src/styles/accommodation-map.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00641 frontend/src/styles/accommodation-recommendations.css](../frontend/src/styles/accommodation-recommendations.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00642 frontend/src/styles/accommodations.css](../frontend/src/styles/accommodations.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00675 frontend/src/styles/favorites-api.css](../frontend/src/styles/favorites-api.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00676 frontend/src/styles/favorites.css](../frontend/src/styles/favorites.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00696 frontend/src/styles/host-property-create.css](../frontend/src/styles/host-property-create.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00697 frontend/src/styles/host-property-detail.css](../frontend/src/styles/host-property-detail.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00698 frontend/src/styles/host-property-edit.css](../frontend/src/styles/host-property-edit.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00699 frontend/src/styles/host-property-page.css](../frontend/src/styles/host-property-page.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00700 frontend/src/styles/host-property-registration.css](../frontend/src/styles/host-property-registration.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00701 frontend/src/styles/host-property-selector.css](../frontend/src/styles/host-property-selector.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00702 frontend/src/styles/host-property.css](../frontend/src/styles/host-property.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00706 frontend/src/styles/host-room-availability.css](../frontend/src/styles/host-room-availability.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00707 frontend/src/styles/host-room-sheet.css](../frontend/src/styles/host-room-sheet.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00708 frontend/src/styles/host-room-types-page.css](../frontend/src/styles/host-room-types-page.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00709 frontend/src/styles/host-room-types-refinement.css](../frontend/src/styles/host-room-types-refinement.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00710 frontend/src/styles/host-room-types.css](../frontend/src/styles/host-room-types.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00711 frontend/src/styles/host-rooms-page.css](../frontend/src/styles/host-rooms-page.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00712 frontend/src/styles/host-rooms-refinement.css](../frontend/src/styles/host-rooms-refinement.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00713 frontend/src/styles/host-rooms.css](../frontend/src/styles/host-rooms.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00730 frontend/src/styles/map-search.css](../frontend/src/styles/map-search.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00732 frontend/src/styles/mobile-property-map.css](../frontend/src/styles/mobile-property-map.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00733 frontend/src/styles/mobile-search-map.css](../frontend/src/styles/mobile-search-map.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00735 frontend/src/styles/multi-floor-room-setup.css](../frontend/src/styles/multi-floor-room-setup.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00747 frontend/src/styles/property-address-autocomplete.css](../frontend/src/styles/property-address-autocomplete.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00748 frontend/src/styles/property-application-status.css](../frontend/src/styles/property-application-status.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00749 frontend/src/styles/property-photo-guide.css](../frontend/src/styles/property-photo-guide.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00750 frontend/src/styles/property-registration-wizard.css](../frontend/src/styles/property-registration-wizard.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00751 frontend/src/styles/property-writing.css](../frontend/src/styles/property-writing.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00758 frontend/src/styles/room-amenity-tags.css](../frontend/src/styles/room-amenity-tags.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00760 frontend/src/styles/room-bulk-status.css](../frontend/src/styles/room-bulk-status.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00761 frontend/src/styles/room-comparison.css](../frontend/src/styles/room-comparison.css) | Web React | 0 | 0 | 0 | 3 | 0 |
| [F00763 frontend/src/styles/room-listing-qr-modal.css](../frontend/src/styles/room-listing-qr-modal.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00764 frontend/src/styles/room-modals.css](../frontend/src/styles/room-modals.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00765 frontend/src/styles/room-publication.css](../frontend/src/styles/room-publication.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00768 frontend/src/styles/room-type-detail.css](../frontend/src/styles/room-type-detail.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00769 frontend/src/styles/room-type-form.css](../frontend/src/styles/room-type-form.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00817 frontend/tests/accommodation-detail.test.js](../frontend/tests/accommodation-detail.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00818 frontend/tests/accommodations.test.js](../frontend/tests/accommodations.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 2 |
| [F00840 frontend/tests/favorites.test.js](../frontend/tests/favorites.test.js) | Kiểm thử | 5 | 0 | 0 | 0 | 1 |
| [F00845 frontend/tests/google-maps-loader.test.js](../frontend/tests/google-maps-loader.test.js) | Kiểm thử | 8 | 0 | 0 | 0 | 0 |
| [F00852 frontend/tests/host-property-list.test.js](../frontend/tests/host-property-list.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00860 frontend/tests/map-clustering.test.js](../frontend/tests/map-clustering.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 3 |
| [F00862 frontend/tests/map-provider.test.js](../frontend/tests/map-provider.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00873 frontend/tests/property-edit.test.js](../frontend/tests/property-edit.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00874 frontend/tests/property-identity-reuse.test.js](../frontend/tests/property-identity-reuse.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 2 |
| [F00876 frontend/tests/property-registration.test.js](../frontend/tests/property-registration.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00877 frontend/tests/property-reverification.test.js](../frontend/tests/property-reverification.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 3 |
| [F00878 frontend/tests/property-writing.test.js](../frontend/tests/property-writing.test.js) | Kiểm thử | 3 | 0 | 0 | 0 | 2 |
| [F00885 frontend/tests/room-batch.test.js](../frontend/tests/room-batch.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 2 |
| [F00887 frontend/tests/room-comparison.test.js](../frontend/tests/room-comparison.test.js) | Kiểm thử | 5 | 0 | 0 | 0 | 1 |
| [F00889 frontend/tests/room-layout.test.js](../frontend/tests/room-layout.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00891 frontend/tests/room-type-excel.test.js](../frontend/tests/room-type-excel.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 1 |
| [F00892 frontend/tests/room-types.test.js](../frontend/tests/room-types.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 2 |
| [F00894 frontend/tests/rooms.test.js](../frontend/tests/rooms.test.js) | Kiểm thử | 3 | 0 | 0 | 0 | 2 |
| [F00932 mobile/scripts/check-favorites.cjs](../mobile/scripts/check-favorites.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00935 mobile/scripts/check-host-property.cjs](../mobile/scripts/check-host-property.cjs) | Cấu hình và vận hành | 5 | 0 | 0 | 0 | 0 |
| [F00942 mobile/scripts/check-property-registration.cjs](../mobile/scripts/check-property-registration.cjs) | Cấu hình và vận hành | 7 | 0 | 0 | 0 | 0 |
| [F00953 mobile/src/app/(main)/host/room-types.tsx](../mobile/src/app/%28main%29/host/room-types.tsx) | Mobile Expo | 0 | 0 | 0 | 0 | 1 |
| [F00954 mobile/src/app/(main)/host/rooms.tsx](../mobile/src/app/%28main%29/host/rooms.tsx) | Mobile Expo | 0 | 0 | 0 | 0 | 1 |
| [F00966 mobile/src/app/favorites.tsx](../mobile/src/app/favorites.tsx) | Mobile Expo | 9 | 26 | 0 | 0 | 15 |
| [F00976 mobile/src/app/host/property-change.tsx](../mobile/src/app/host/property-change.tsx) | Mobile Expo | 15 | 36 | 0 | 0 | 17 |
| [F00977 mobile/src/app/host/property-management.tsx](../mobile/src/app/host/property-management.tsx) | Mobile Expo | 2 | 3 | 0 | 0 | 5 |
| [F00978 mobile/src/app/host/property-registration.tsx](../mobile/src/app/host/property-registration.tsx) | Mobile Expo | 10 | 58 | 0 | 0 | 13 |
| [F00979 mobile/src/app/host/property.tsx](../mobile/src/app/host/property.tsx) | Mobile Expo | 2 | 1 | 0 | 0 | 6 |
| [F00980 mobile/src/app/host/room-setup.tsx](../mobile/src/app/host/room-setup.tsx) | Mobile Expo | 47 | 66 | 0 | 0 | 17 |
| [F00981 mobile/src/app/host/room-type-detail.tsx](../mobile/src/app/host/room-type-detail.tsx) | Mobile Expo | 17 | 25 | 0 | 0 | 14 |
| [F00982 mobile/src/app/host/room-type.tsx](../mobile/src/app/host/room-type.tsx) | Mobile Expo | 22 | 34 | 0 | 0 | 16 |
| [F00983 mobile/src/app/host/room.tsx](../mobile/src/app/host/room.tsx) | Mobile Expo | 23 | 88 | 0 | 0 | 20 |
| [F00989 mobile/src/app/rooms/&#91;roomTypeId&#93;.tsx](../mobile/src/app/rooms/%5BroomTypeId%5D.tsx) | Mobile Expo | 10 | 15 | 0 | 0 | 11 |
| [F00990 mobile/src/app/rooms/compare.tsx](../mobile/src/app/rooms/compare.tsx) | Mobile Expo | 12 | 12 | 0 | 0 | 8 |
| [F01025 mobile/src/components/favorites/compare-selection-bar.tsx](../mobile/src/components/favorites/compare-selection-bar.tsx) | Mobile Expo | 1 | 3 | 0 | 1 | 4 |
| [F01026 mobile/src/components/favorites/favorite-header-button.tsx](../mobile/src/components/favorites/favorite-header-button.tsx) | Mobile Expo | 1 | 1 | 0 | 7 | 4 |
| [F01027 mobile/src/components/favorites/favorite-toggle-button.tsx](../mobile/src/components/favorites/favorite-toggle-button.tsx) | Mobile Expo | 2 | 1 | 0 | 3 | 4 |
| [F01028 mobile/src/components/favorites/saved-room-card.tsx](../mobile/src/components/favorites/saved-room-card.tsx) | Mobile Expo | 2 | 4 | 0 | 1 | 6 |
| [F01039 mobile/src/components/home/map-discovery-banner.tsx](../mobile/src/components/home/map-discovery-banner.tsx) | Mobile Expo | 1 | 1 | 0 | 1 | 2 |
| [F01040 mobile/src/components/home/room-card.tsx](../mobile/src/components/home/room-card.tsx) | Mobile Expo | 2 | 10 | 0 | 3 | 5 |
| [F01063 mobile/src/components/host/property-change-editors.tsx](../mobile/src/components/host/property-change-editors.tsx) | Mobile Expo | 9 | 49 | 0 | 1 | 9 |
| [F01064 mobile/src/components/host/property-change-overview.tsx](../mobile/src/components/host/property-change-overview.tsx) | Mobile Expo | 2 | 1 | 0 | 1 | 4 |
| [F01065 mobile/src/components/host/property-change-review.tsx](../mobile/src/components/host/property-change-review.tsx) | Mobile Expo | 1 | 7 | 0 | 1 | 6 |
| [F01066 mobile/src/components/host/property-change-status.tsx](../mobile/src/components/host/property-change-status.tsx) | Mobile Expo | 1 | 3 | 0 | 1 | 5 |
| [F01067 mobile/src/components/host/property-detail-content.tsx](../mobile/src/components/host/property-detail-content.tsx) | Mobile Expo | 15 | 9 | 0 | 1 | 11 |
| [F01068 mobile/src/components/host/property-gallery.tsx](../mobile/src/components/host/property-gallery.tsx) | Mobile Expo | 5 | 13 | 0 | 1 | 7 |
| [F01073 mobile/src/components/host/room-detail-sheets.tsx](../mobile/src/components/host/room-detail-sheets.tsx) | Mobile Expo | 10 | 28 | 0 | 1 | 8 |
| [F01074 mobile/src/components/host/room-setup-sheets.tsx](../mobile/src/components/host/room-setup-sheets.tsx) | Mobile Expo | 20 | 46 | 0 | 1 | 8 |
| [F01075 mobile/src/components/host/room-setup-type-modal.tsx](../mobile/src/components/host/room-setup-type-modal.tsx) | Mobile Expo | 11 | 30 | 0 | 1 | 11 |
| [F01078 mobile/src/components/host/room-type-editor-sheets.tsx](../mobile/src/components/host/room-type-editor-sheets.tsx) | Mobile Expo | 10 | 36 | 0 | 4 | 7 |
| [F01079 mobile/src/components/host/room-type-gallery.tsx](../mobile/src/components/host/room-type-gallery.tsx) | Mobile Expo | 6 | 16 | 0 | 1 | 4 |
| [F01080 mobile/src/components/host/room-type-photo-editor.tsx](../mobile/src/components/host/room-type-photo-editor.tsx) | Mobile Expo | 12 | 25 | 0 | 1 | 7 |
| [F01081 mobile/src/components/host/room-types-screen.tsx](../mobile/src/components/host/room-types-screen.tsx) | Mobile Expo | 23 | 34 | 0 | 2 | 12 |
| [F01082 mobile/src/components/host/room-types-sheets.tsx](../mobile/src/components/host/room-types-sheets.tsx) | Mobile Expo | 5 | 19 | 0 | 5 | 6 |
| [F01083 mobile/src/components/host/rooms-screen.tsx](../mobile/src/components/host/rooms-screen.tsx) | Mobile Expo | 25 | 41 | 0 | 2 | 11 |
| [F01084 mobile/src/components/host/rooms-sheets.tsx](../mobile/src/components/host/rooms-sheets.tsx) | Mobile Expo | 11 | 42 | 0 | 1 | 7 |
| [F01086 mobile/src/components/host/use-property-registration.ts](../mobile/src/components/host/use-property-registration.ts) | Mobile Expo | 21 | 0 | 0 | 1 | 5 |
| [F01090 mobile/src/components/listings/compact-room-skeleton.tsx](../mobile/src/components/listings/compact-room-skeleton.tsx) | Mobile Expo | 1 | 0 | 0 | 5 | 1 |
| [F01091 mobile/src/components/listings/property-image-gallery.tsx](../mobile/src/components/listings/property-image-gallery.tsx) | Mobile Expo | 2 | 6 | 0 | 1 | 4 |
| [F01099 mobile/src/components/search/search-map-sheet.tsx](../mobile/src/components/search/search-map-sheet.tsx) | Mobile Expo | 5 | 14 | 0 | 3 | 7 |
| [F01100 mobile/src/components/search/search-map-view.native.tsx](../mobile/src/components/search/search-map-view.native.tsx) | Mobile Expo | 13 | 20 | 0 | 0 | 6 |
| [F01101 mobile/src/components/search/search-map-view.tsx](../mobile/src/components/search/search-map-view.tsx) | Mobile Expo | 5 | 7 | 0 | 2 | 5 |
| [F01102 mobile/src/components/search/search-room-card.tsx](../mobile/src/components/search/search-room-card.tsx) | Mobile Expo | 2 | 3 | 0 | 1 | 6 |
| [F01103 mobile/src/components/search/search-room-skeleton.tsx](../mobile/src/components/search/search-room-skeleton.tsx) | Mobile Expo | 1 | 0 | 0 | 1 | 2 |
| [F01123 mobile/src/context/favorites-context.tsx](../mobile/src/context/favorites-context.tsx) | Mobile Expo | 4 | 0 | 0 | 4 | 2 |
| [F01127 mobile/src/context/room-search-context.tsx](../mobile/src/context/room-search-context.tsx) | Mobile Expo | 12 | 0 | 0 | 6 | 5 |
| [F01132 mobile/src/hooks/use-listing-favorites.ts](../mobile/src/hooks/use-listing-favorites.ts) | Mobile Expo | 2 | 0 | 0 | 5 | 2 |
| [F01138 mobile/src/services/accommodations.ts](../mobile/src/services/accommodations.ts) | Mobile Expo | 12 | 0 | 0 | 58 | 2 |
| [F01150 mobile/src/services/favorites-store.ts](../mobile/src/services/favorites-store.ts) | Mobile Expo | 7 | 0 | 0 | 1 | 2 |
| [F01151 mobile/src/services/favorites.ts](../mobile/src/services/favorites.ts) | Mobile Expo | 10 | 0 | 0 | 6 | 1 |
| [F01160 mobile/src/services/host-property.ts](../mobile/src/services/host-property.ts) | Mobile Expo | 8 | 0 | 0 | 3 | 1 |
| [F01161 mobile/src/services/host-room-type-editor.ts](../mobile/src/services/host-room-type-editor.ts) | Mobile Expo | 22 | 0 | 0 | 6 | 2 |
| [F01162 mobile/src/services/host-room-types.ts](../mobile/src/services/host-room-types.ts) | Mobile Expo | 15 | 0 | 0 | 17 | 1 |
| [F01163 mobile/src/services/host-rooms.ts](../mobile/src/services/host-rooms.ts) | Mobile Expo | 27 | 0 | 0 | 5 | 1 |
| [F01169 mobile/src/services/map-search.ts](../mobile/src/services/map-search.ts) | Mobile Expo | 10 | 0 | 0 | 4 | 1 |
| [F01173 mobile/src/services/property-change-draft.ts](../mobile/src/services/property-change-draft.ts) | Mobile Expo | 5 | 0 | 0 | 2 | 0 |
| [F01174 mobile/src/services/property-change-draft.web.ts](../mobile/src/services/property-change-draft.web.ts) | Mobile Expo | 5 | 0 | 0 | 0 | 0 |
| [F01175 mobile/src/services/property-change-upload.ts](../mobile/src/services/property-change-upload.ts) | Mobile Expo | 8 | 0 | 0 | 3 | 3 |
| [F01176 mobile/src/services/property-change-upload.web.ts](../mobile/src/services/property-change-upload.web.ts) | Mobile Expo | 9 | 0 | 0 | 0 | 3 |
| [F01177 mobile/src/services/property-change.ts](../mobile/src/services/property-change.ts) | Mobile Expo | 17 | 0 | 0 | 8 | 2 |
| [F01178 mobile/src/services/property-registration.ts](../mobile/src/services/property-registration.ts) | Mobile Expo | 14 | 0 | 0 | 21 | 0 |
| [F01192 mobile/src/services/room-comparison.ts](../mobile/src/services/room-comparison.ts) | Mobile Expo | 9 | 0 | 0 | 5 | 4 |
| [F01193 mobile/src/services/room-search.ts](../mobile/src/services/room-search.ts) | Mobile Expo | 16 | 0 | 0 | 9 | 1 |
| [F01194 mobile/src/services/room-setup-draft.ts](../mobile/src/services/room-setup-draft.ts) | Mobile Expo | 5 | 0 | 0 | 1 | 0 |
| [F01195 mobile/src/services/room-setup-draft.web.ts](../mobile/src/services/room-setup-draft.web.ts) | Mobile Expo | 5 | 0 | 0 | 0 | 0 |
| [F01196 mobile/src/services/room-setup-upload.ts](../mobile/src/services/room-setup-upload.ts) | Mobile Expo | 3 | 0 | 0 | 1 | 3 |
| [F01197 mobile/src/services/room-setup-upload.web.ts](../mobile/src/services/room-setup-upload.web.ts) | Mobile Expo | 4 | 0 | 0 | 0 | 3 |
| [F01198 mobile/src/services/room-setup.ts](../mobile/src/services/room-setup.ts) | Mobile Expo | 30 | 0 | 0 | 5 | 3 |
| [F01204 mobile/src/services/saved-rooms.ts](../mobile/src/services/saved-rooms.ts) | Mobile Expo | 4 | 0 | 0 | 1 | 1 |
| [F01213 mobile/tests/accommodations.test.ts](../mobile/tests/accommodations.test.ts) | Kiểm thử | 6 | 0 | 0 | 0 | 0 |
| [F01216 mobile/tests/favorites.test.ts](../mobile/tests/favorites.test.ts) | Kiểm thử | 14 | 0 | 0 | 0 | 1 |
| [F01224 mobile/tests/property-change.test.ts](../mobile/tests/property-change.test.ts) | Kiểm thử | 1 | 0 | 0 | 0 | 0 |
| [F01225 mobile/tests/property-registration.test.ts](../mobile/tests/property-registration.test.ts) | Kiểm thử | 0 | 0 | 0 | 0 | 0 |
| [F01229 mobile/tests/room-search.test.ts](../mobile/tests/room-search.test.ts) | Kiểm thử | 0 | 0 | 0 | 0 | 0 |
| [F01230 mobile/tests/room-setup.test.ts](../mobile/tests/room-setup.test.ts) | Kiểm thử | 5 | 0 | 0 | 0 | 0 |
| [F01231 mobile/tests/room-type-edit-delete.test.ts](../mobile/tests/room-type-edit-delete.test.ts) | Kiểm thử | 4 | 0 | 0 | 0 | 0 |
| [F01234 mobile/tests/search-map-compare.test.ts](../mobile/tests/search-map-compare.test.ts) | Kiểm thử | 2 | 0 | 0 | 0 | 0 |
| [F01251 scripts/seed-demo-accommodations.ps1](../scripts/seed-demo-accommodations.ps1) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F01263 sql/iteration-2-favorites.sql](../sql/iteration-2-favorites.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01270 sql/migrations/20261111_property_reverification.sql](../sql/migrations/20261111_property_reverification.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01271 sql/migrations/20261111_room_type_availability.sql](../sql/migrations/20261111_room_type_availability.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01279 sql/migrations/20261121_room_tenancies.sql](../sql/migrations/20261121_room_tenancies.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01293 sql/migrations/20261129_room_sheet_sync.sql](../sql/migrations/20261129_room_sheet_sync.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01305 sql/migrations/20261208_property_official_verification.sql](../sql/migrations/20261208_property_official_verification.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01318 sql/room-lease-dates.sql](../sql/room-lease-dates.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01319 sql/room-publication.sql](../sql/room-publication.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01320 sql/seed-accommodations-demo.sql](../sql/seed-accommodations-demo.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01344 src/main/java/org/hlrcs/controller/AccommodationController.java](../src/main/java/org/hlrcs/controller/AccommodationController.java) | Backend Spring Boot | 9 | 0 | 9 | 0 | 6 |
| [F01359 src/main/java/org/hlrcs/controller/FavoriteController.java](../src/main/java/org/hlrcs/controller/FavoriteController.java) | Backend Spring Boot | 6 | 0 | 5 | 0 | 3 |
| [F01370 src/main/java/org/hlrcs/controller/HostPropertyController.java](../src/main/java/org/hlrcs/controller/HostPropertyController.java) | Backend Spring Boot | 2 | 0 | 2 | 0 | 4 |
| [F01372 src/main/java/org/hlrcs/controller/HostRoomSheetController.java](../src/main/java/org/hlrcs/controller/HostRoomSheetController.java) | Backend Spring Boot | 7 | 0 | 7 | 0 | 3 |
| [F01373 src/main/java/org/hlrcs/controller/HostRoomTypeController.java](../src/main/java/org/hlrcs/controller/HostRoomTypeController.java) | Backend Spring Boot | 9 | 0 | 9 | 0 | 4 |
| [F01374 src/main/java/org/hlrcs/controller/HostRoomsController.java](../src/main/java/org/hlrcs/controller/HostRoomsController.java) | Backend Spring Boot | 15 | 0 | 14 | 0 | 7 |
| [F01385 src/main/java/org/hlrcs/controller/PropertyRegistrationController.java](../src/main/java/org/hlrcs/controller/PropertyRegistrationController.java) | Backend Spring Boot | 7 | 0 | 7 | 0 | 8 |
| [F01386 src/main/java/org/hlrcs/controller/PropertyWritingController.java](../src/main/java/org/hlrcs/controller/PropertyWritingController.java) | Backend Spring Boot | 2 | 0 | 2 | 0 | 2 |
| [F01387 src/main/java/org/hlrcs/controller/PublicPropertyController.java](../src/main/java/org/hlrcs/controller/PublicPropertyController.java) | Backend Spring Boot | 4 | 0 | 3 | 0 | 2 |
| [F01395 src/main/java/org/hlrcs/controller/RoomSheetWebhookController.java](../src/main/java/org/hlrcs/controller/RoomSheetWebhookController.java) | Backend Spring Boot | 1 | 0 | 1 | 0 | 1 |
| [F01453 src/main/java/org/hlrcs/dto/request/PropertyRegistrationRequest.java](../src/main/java/org/hlrcs/dto/request/PropertyRegistrationRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 13 | 0 |
| [F01454 src/main/java/org/hlrcs/dto/request/PropertyResubmissionRequest.java](../src/main/java/org/hlrcs/dto/request/PropertyResubmissionRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01459 src/main/java/org/hlrcs/dto/request/RoomBatchRequest.java](../src/main/java/org/hlrcs/dto/request/RoomBatchRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 0 | 0 |
| [F01461 src/main/java/org/hlrcs/dto/request/RoomLayoutRequest.java](../src/main/java/org/hlrcs/dto/request/RoomLayoutRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01462 src/main/java/org/hlrcs/dto/request/RoomPublicationRequest.java](../src/main/java/org/hlrcs/dto/request/RoomPublicationRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 0 | 0 |
| [F01463 src/main/java/org/hlrcs/dto/request/RoomRequest.java](../src/main/java/org/hlrcs/dto/request/RoomRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01464 src/main/java/org/hlrcs/dto/request/RoomSetupRequest.java](../src/main/java/org/hlrcs/dto/request/RoomSetupRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01465 src/main/java/org/hlrcs/dto/request/RoomStatusRequest.java](../src/main/java/org/hlrcs/dto/request/RoomStatusRequest.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 0 |
| [F01467 src/main/java/org/hlrcs/dto/request/RoomTypeRequest.java](../src/main/java/org/hlrcs/dto/request/RoomTypeRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 1 |
| [F01469 src/main/java/org/hlrcs/dto/request/RoomVisibilityRequest.java](../src/main/java/org/hlrcs/dto/request/RoomVisibilityRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01477 src/main/java/org/hlrcs/dto/response/AccommodationDetail.java](../src/main/java/org/hlrcs/dto/response/AccommodationDetail.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01478 src/main/java/org/hlrcs/dto/response/AccommodationPage.java](../src/main/java/org/hlrcs/dto/response/AccommodationPage.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01479 src/main/java/org/hlrcs/dto/response/AccommodationSummary.java](../src/main/java/org/hlrcs/dto/response/AccommodationSummary.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 1 |
| [F01484 src/main/java/org/hlrcs/dto/response/FavoriteResponse.java](../src/main/java/org/hlrcs/dto/response/FavoriteResponse.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01486 src/main/java/org/hlrcs/dto/response/HostPostTemplateProperty.java](../src/main/java/org/hlrcs/dto/response/HostPostTemplateProperty.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01487 src/main/java/org/hlrcs/dto/response/HostPropertyResponse.java](../src/main/java/org/hlrcs/dto/response/HostPropertyResponse.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01488 src/main/java/org/hlrcs/dto/response/HostRoomTypesResponse.java](../src/main/java/org/hlrcs/dto/response/HostRoomTypesResponse.java) | Backend Spring Boot | 1 | 0 | 0 | 2 | 1 |
| [F01489 src/main/java/org/hlrcs/dto/response/HostRoomsResponse.java](../src/main/java/org/hlrcs/dto/response/HostRoomsResponse.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01491 src/main/java/org/hlrcs/dto/response/PropertyRegistrationResponse.java](../src/main/java/org/hlrcs/dto/response/PropertyRegistrationResponse.java) | Backend Spring Boot | 1 | 0 | 0 | 4 | 1 |
| [F01529 src/main/java/org/hlrcs/entity/PassRoomPostDetail.java](../src/main/java/org/hlrcs/entity/PassRoomPostDetail.java) | Backend Spring Boot | 0 | 0 | 0 | 0 | 0 |
| [F01536 src/main/java/org/hlrcs/entity/Property.java](../src/main/java/org/hlrcs/entity/Property.java) | Backend Spring Boot | 0 | 0 | 0 | 11 | 0 |
| [F01537 src/main/java/org/hlrcs/entity/PropertyAssignmentEvent.java](../src/main/java/org/hlrcs/entity/PropertyAssignmentEvent.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01546 src/main/java/org/hlrcs/entity/PropertyRegistration.java](../src/main/java/org/hlrcs/entity/PropertyRegistration.java) | Backend Spring Boot | 0 | 0 | 0 | 9 | 1 |
| [F01547 src/main/java/org/hlrcs/entity/PropertySubmissionEvent.java](../src/main/java/org/hlrcs/entity/PropertySubmissionEvent.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01556 src/main/java/org/hlrcs/entity/Room.java](../src/main/java/org/hlrcs/entity/Room.java) | Backend Spring Boot | 0 | 0 | 0 | 12 | 0 |
| [F01557 src/main/java/org/hlrcs/entity/RoomBill.java](../src/main/java/org/hlrcs/entity/RoomBill.java) | Backend Spring Boot | 9 | 0 | 0 | 8 | 0 |
| [F01558 src/main/java/org/hlrcs/entity/RoomBillItem.java](../src/main/java/org/hlrcs/entity/RoomBillItem.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01563 src/main/java/org/hlrcs/entity/RoomSheetConnection.java](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01565 src/main/java/org/hlrcs/entity/RoomType.java](../src/main/java/org/hlrcs/entity/RoomType.java) | Backend Spring Boot | 0 | 0 | 0 | 8 | 0 |
| [F01566 src/main/java/org/hlrcs/entity/RoomTypeAmenity.java](../src/main/java/org/hlrcs/entity/RoomTypeAmenity.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01567 src/main/java/org/hlrcs/entity/RoomTypeAmenityId.java](../src/main/java/org/hlrcs/entity/RoomTypeAmenityId.java) | Backend Spring Boot | 2 | 0 | 0 | 1 | 1 |
| [F01568 src/main/java/org/hlrcs/entity/RoomTypeImage.java](../src/main/java/org/hlrcs/entity/RoomTypeImage.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01569 src/main/java/org/hlrcs/entity/RoomTypeVideo.java](../src/main/java/org/hlrcs/entity/RoomTypeVideo.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01572 src/main/java/org/hlrcs/entity/RoommatePostDetail.java](../src/main/java/org/hlrcs/entity/RoommatePostDetail.java) | Backend Spring Boot | 0 | 0 | 0 | 0 | 1 |
| [F01602 src/main/java/org/hlrcs/entity/enums/RoommateType.java](../src/main/java/org/hlrcs/entity/enums/RoommateType.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01660 src/main/java/org/hlrcs/repository/PropertyAssignmentEventRepository.java](../src/main/java/org/hlrcs/repository/PropertyAssignmentEventRepository.java) | Backend Spring Boot | 2 | 0 | 0 | 5 | 1 |
| [F01669 src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java) | Backend Spring Boot | 28 | 0 | 0 | 22 | 2 |
| [F01670 src/main/java/org/hlrcs/repository/PropertyRepository.java](../src/main/java/org/hlrcs/repository/PropertyRepository.java) | Backend Spring Boot | 22 | 0 | 0 | 22 | 1 |
| [F01671 src/main/java/org/hlrcs/repository/PropertySubmissionEventRepository.java](../src/main/java/org/hlrcs/repository/PropertySubmissionEventRepository.java) | Backend Spring Boot | 1 | 0 | 0 | 1 | 1 |
| [F01680 src/main/java/org/hlrcs/repository/RoomBillItemRepository.java](../src/main/java/org/hlrcs/repository/RoomBillItemRepository.java) | Backend Spring Boot | 5 | 0 | 0 | 4 | 1 |
| [F01684 src/main/java/org/hlrcs/repository/RoomBillRepository.java](../src/main/java/org/hlrcs/repository/RoomBillRepository.java) | Backend Spring Boot | 20 | 0 | 0 | 10 | 2 |
| [F01685 src/main/java/org/hlrcs/repository/RoomRepository.java](../src/main/java/org/hlrcs/repository/RoomRepository.java) | Backend Spring Boot | 37 | 0 | 0 | 23 | 1 |
| [F01686 src/main/java/org/hlrcs/repository/RoomSheetConnectionRepository.java](../src/main/java/org/hlrcs/repository/RoomSheetConnectionRepository.java) | Backend Spring Boot | 5 | 0 | 0 | 2 | 1 |
| [F01688 src/main/java/org/hlrcs/repository/RoomTypeAmenityRepository.java](../src/main/java/org/hlrcs/repository/RoomTypeAmenityRepository.java) | Backend Spring Boot | 1 | 0 | 0 | 1 | 2 |
| [F01689 src/main/java/org/hlrcs/repository/RoomTypeImageRepository.java](../src/main/java/org/hlrcs/repository/RoomTypeImageRepository.java) | Backend Spring Boot | 14 | 0 | 0 | 6 | 1 |
| [F01690 src/main/java/org/hlrcs/repository/RoomTypeRepository.java](../src/main/java/org/hlrcs/repository/RoomTypeRepository.java) | Backend Spring Boot | 6 | 0 | 0 | 8 | 2 |
| [F01691 src/main/java/org/hlrcs/repository/RoomTypeVideoRepository.java](../src/main/java/org/hlrcs/repository/RoomTypeVideoRepository.java) | Backend Spring Boot | 1 | 0 | 0 | 1 | 1 |
| [F01722 src/main/java/org/hlrcs/service/AccommodationRecommendationService.java](../src/main/java/org/hlrcs/service/AccommodationRecommendationService.java) | Backend Spring Boot | 8 | 0 | 0 | 2 | 4 |
| [F01723 src/main/java/org/hlrcs/service/AccommodationService.java](../src/main/java/org/hlrcs/service/AccommodationService.java) | Backend Spring Boot | 29 | 0 | 0 | 5 | 16 |
| [F01726 src/main/java/org/hlrcs/service/AutomaticPropertyVerification.java](../src/main/java/org/hlrcs/service/AutomaticPropertyVerification.java) | Backend Spring Boot | 6 | 0 | 0 | 1 | 12 |
| [F01769 src/main/java/org/hlrcs/service/FavoriteService.java](../src/main/java/org/hlrcs/service/FavoriteService.java) | Backend Spring Boot | 8 | 0 | 0 | 1 | 12 |
| [F01770 src/main/java/org/hlrcs/service/GeminiAccommodationClient.java](../src/main/java/org/hlrcs/service/GeminiAccommodationClient.java) | Backend Spring Boot | 6 | 0 | 0 | 6 | 1 |
| [F01780 src/main/java/org/hlrcs/service/HostPropertyService.java](../src/main/java/org/hlrcs/service/HostPropertyService.java) | Backend Spring Boot | 5 | 0 | 0 | 2 | 16 |
| [F01781 src/main/java/org/hlrcs/service/HostRoomTypeService.java](../src/main/java/org/hlrcs/service/HostRoomTypeService.java) | Backend Spring Boot | 12 | 0 | 0 | 2 | 25 |
| [F01782 src/main/java/org/hlrcs/service/HostRoomsService.java](../src/main/java/org/hlrcs/service/HostRoomsService.java) | Backend Spring Boot | 24 | 0 | 0 | 2 | 22 |
| [F01797 src/main/java/org/hlrcs/service/OfficialPropertyVerificationClient.java](../src/main/java/org/hlrcs/service/OfficialPropertyVerificationClient.java) | Backend Spring Boot | 4 | 0 | 0 | 2 | 0 |
| [F01806 src/main/java/org/hlrcs/service/PropertyAreas.java](../src/main/java/org/hlrcs/service/PropertyAreas.java) | Backend Spring Boot | 4 | 0 | 0 | 0 | 0 |
| [F01808 src/main/java/org/hlrcs/service/PropertyDescriptionService.java](../src/main/java/org/hlrcs/service/PropertyDescriptionService.java) | Backend Spring Boot | 12 | 0 | 0 | 2 | 3 |
| [F01809 src/main/java/org/hlrcs/service/PropertyEditService.java](../src/main/java/org/hlrcs/service/PropertyEditService.java) | Backend Spring Boot | 8 | 0 | 0 | 2 | 10 |
| [F01815 src/main/java/org/hlrcs/service/PropertyRegistrationService.java](../src/main/java/org/hlrcs/service/PropertyRegistrationService.java) | Backend Spring Boot | 13 | 0 | 0 | 4 | 14 |
| [F01816 src/main/java/org/hlrcs/service/PropertyReverification.java](../src/main/java/org/hlrcs/service/PropertyReverification.java) | Backend Spring Boot | 5 | 0 | 0 | 0 | 1 |
| [F01818 src/main/java/org/hlrcs/service/PropertyVerificationAccess.java](../src/main/java/org/hlrcs/service/PropertyVerificationAccess.java) | Backend Spring Boot | 10 | 0 | 0 | 3 | 5 |
| [F01819 src/main/java/org/hlrcs/service/PropertyVerificationPrecheck.java](../src/main/java/org/hlrcs/service/PropertyVerificationPrecheck.java) | Backend Spring Boot | 7 | 0 | 0 | 3 | 2 |
| [F01820 src/main/java/org/hlrcs/service/PublicAccommodationPolicy.java](../src/main/java/org/hlrcs/service/PublicAccommodationPolicy.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 3 |
| [F01821 src/main/java/org/hlrcs/service/PublicPropertyService.java](../src/main/java/org/hlrcs/service/PublicPropertyService.java) | Backend Spring Boot | 9 | 0 | 0 | 3 | 9 |
| [F01838 src/main/java/org/hlrcs/service/RoomMapping.java](../src/main/java/org/hlrcs/service/RoomMapping.java) | Backend Spring Boot | 6 | 0 | 0 | 4 | 4 |
| [F01840 src/main/java/org/hlrcs/service/RoomRules.java](../src/main/java/org/hlrcs/service/RoomRules.java) | Backend Spring Boot | 6 | 0 | 0 | 0 | 2 |
| [F01841 src/main/java/org/hlrcs/service/RoomSheetData.java](../src/main/java/org/hlrcs/service/RoomSheetData.java) | Backend Spring Boot | 20 | 0 | 0 | 4 | 3 |
| [F01842 src/main/java/org/hlrcs/service/RoomSheetManagementData.java](../src/main/java/org/hlrcs/service/RoomSheetManagementData.java) | Backend Spring Boot | 18 | 0 | 0 | 3 | 4 |
| [F01843 src/main/java/org/hlrcs/service/RoomSheetPoller.java](../src/main/java/org/hlrcs/service/RoomSheetPoller.java) | Backend Spring Boot | 4 | 0 | 0 | 0 | 1 |
| [F01844 src/main/java/org/hlrcs/service/RoomSheetSyncService.java](../src/main/java/org/hlrcs/service/RoomSheetSyncService.java) | Backend Spring Boot | 33 | 0 | 0 | 6 | 22 |
| [F01861 src/main/java/org/hlrcs/service/SimpleAccommodationQuery.java](../src/main/java/org/hlrcs/service/SimpleAccommodationQuery.java) | Backend Spring Boot | 3 | 0 | 0 | 0 | 1 |
| [F01884 src/test/java/org/hlrcs/AccommodationTests.java](../src/test/java/org/hlrcs/AccommodationTests.java) | Kiểm thử | 26 | 0 | 0 | 0 | 5 |
| [F01910 src/test/java/org/hlrcs/FavoriteTests.java](../src/test/java/org/hlrcs/FavoriteTests.java) | Kiểm thử | 12 | 0 | 0 | 0 | 2 |
| [F01925 src/test/java/org/hlrcs/PropertyDescriptionLiveTests.java](../src/test/java/org/hlrcs/PropertyDescriptionLiveTests.java) | Kiểm thử | 1 | 0 | 0 | 0 | 4 |
| [F01933 src/test/java/org/hlrcs/RoomSheetSyncTests.java](../src/test/java/org/hlrcs/RoomSheetSyncTests.java) | Kiểm thử | 26 | 0 | 0 | 0 | 10 |
| [F01947 src/test/java/org/hlrcs/service/AutomaticPropertyVerificationTests.java](../src/test/java/org/hlrcs/service/AutomaticPropertyVerificationTests.java) | Kiểm thử | 8 | 0 | 0 | 0 | 15 |
| [F01971 src/test/java/org/hlrcs/service/GeminiAccommodationClientTests.java](../src/test/java/org/hlrcs/service/GeminiAccommodationClientTests.java) | Kiểm thử | 5 | 0 | 0 | 0 | 2 |
| [F01972 src/test/java/org/hlrcs/service/GeminiAccommodationConfigurationTests.java](../src/test/java/org/hlrcs/service/GeminiAccommodationConfigurationTests.java) | Kiểm thử | 1 | 0 | 0 | 0 | 0 |
| [F01978 src/test/java/org/hlrcs/service/PropertyDescriptionTests.java](../src/test/java/org/hlrcs/service/PropertyDescriptionTests.java) | Kiểm thử | 8 | 0 | 0 | 0 | 3 |
| [F01979 src/test/java/org/hlrcs/service/PropertyIdentityReuseTests.java](../src/test/java/org/hlrcs/service/PropertyIdentityReuseTests.java) | Kiểm thử | 8 | 0 | 0 | 0 | 7 |
| [F01981 src/test/java/org/hlrcs/service/PropertyReverificationTests.java](../src/test/java/org/hlrcs/service/PropertyReverificationTests.java) | Kiểm thử | 4 | 0 | 0 | 0 | 1 |
| [F01982 src/test/java/org/hlrcs/service/PropertyVerificationPrecheckTests.java](../src/test/java/org/hlrcs/service/PropertyVerificationPrecheckTests.java) | Kiểm thử | 5 | 0 | 0 | 0 | 2 |
| [F01993 src/test/java/org/hlrcs/service/SimpleAccommodationQueryTests.java](../src/test/java/org/hlrcs/service/SimpleAccommodationQueryTests.java) | Kiểm thử | 3 | 0 | 0 | 0 | 0 |

## M06 · Tài khoản và phân quyền

| ID và nguồn | Phạm vi | Hàm | UI | API Spring | Tham chiếu đến | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [F00029 frontend/reference/auth/css/styles.css](../frontend/reference/auth/css/styles.css) | Mẫu tham chiếu Web | 0 | 0 | 0 | 0 | 0 |
| [F00030 frontend/reference/auth/html/login.html](../frontend/reference/auth/html/login.html) | Mẫu tham chiếu Web | 0 | 0 | 0 | 0 | 0 |
| [F00031 frontend/reference/auth/html/register.html](../frontend/reference/auth/html/register.html) | Mẫu tham chiếu Web | 0 | 0 | 0 | 0 | 0 |
| [F00032 frontend/reference/auth/js/app.js](../frontend/reference/auth/js/app.js) | Mẫu tham chiếu Web | 6 | 0 | 0 | 0 | 0 |
| [F00033 frontend/reference/auth/js/register.js](../frontend/reference/auth/js/register.js) | Mẫu tham chiếu Web | 3 | 0 | 0 | 0 | 0 |
| [F00038 frontend/scripts/check-auth-mobile.cjs](../frontend/scripts/check-auth-mobile.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00080 frontend/scripts/check-profile-mobile.cjs](../frontend/scripts/check-profile-mobile.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00081 frontend/scripts/check-profile-phone-otp.cjs](../frontend/scripts/check-profile-phone-otp.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00082 frontend/scripts/check-profile-prototype.cjs](../frontend/scripts/check-profile-prototype.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00145 frontend/src/components/AuthLayout.jsx](../frontend/src/components/AuthLayout.jsx) | Web React | 2 | 1 | 0 | 0 | 1 |
| [F00178 frontend/src/components/GoogleSignIn.jsx](../frontend/src/components/GoogleSignIn.jsx) | Web React | 4 | 1 | 0 | 1 | 0 |
| [F00205 frontend/src/components/PasswordRecoveryDialog.jsx](../frontend/src/components/PasswordRecoveryDialog.jsx) | Web React | 6 | 11 | 0 | 2 | 5 |
| [F00207 frontend/src/components/ProfilePhoneOtp.jsx](../frontend/src/components/ProfilePhoneOtp.jsx) | Web React | 10 | 10 | 0 | 2 | 5 |
| [F00440 frontend/src/context/AuthContext.jsx](../frontend/src/context/AuthContext.jsx) | Web React | 15 | 2 | 0 | 61 | 4 |
| [F00460 frontend/src/pages/AuthPage.jsx](../frontend/src/pages/AuthPage.jsx) | Web React | 9 | 31 | 0 | 1 | 10 |
| [F00467 frontend/src/pages/InitialPasswordPage.jsx](../frontend/src/pages/InitialPasswordPage.jsx) | Web React | 3 | 5 | 0 | 1 | 5 |
| [F00471 frontend/src/pages/ProfilePage.jsx](../frontend/src/pages/ProfilePage.jsx) | Web React | 17 | 7 | 0 | 1 | 16 |
| [F00472 frontend/src/pages/ProfilePrototype.jsx](../frontend/src/pages/ProfilePrototype.jsx) | Web React | 1 | 29 | 0 | 1 | 2 |
| [F00548 frontend/src/services/auth.js](../frontend/src/services/auth.js) | Web React | 17 | 0 | 0 | 53 | 1 |
| [F00584 frontend/src/services/password-recovery.js](../frontend/src/services/password-recovery.js) | Web React | 9 | 0 | 0 | 4 | 1 |
| [F00645 frontend/src/styles/auth-mobile.css](../frontend/src/styles/auth-mobile.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00646 frontend/src/styles/auth.css](../frontend/src/styles/auth.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00723 frontend/src/styles/initial-password.css](../frontend/src/styles/initial-password.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00738 frontend/src/styles/password-recovery.css](../frontend/src/styles/password-recovery.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00742 frontend/src/styles/profile-mobile.css](../frontend/src/styles/profile-mobile.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00743 frontend/src/styles/profile-phone-otp.css](../frontend/src/styles/profile-phone-otp.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00744 frontend/src/styles/profile-prototype-integration.css](../frontend/src/styles/profile-prototype-integration.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00745 frontend/src/styles/profile-prototype.css](../frontend/src/styles/profile-prototype.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00746 frontend/src/styles/profile.css](../frontend/src/styles/profile.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00822 frontend/tests/auth-api.test.js](../frontend/tests/auth-api.test.js) | Kiểm thử | 6 | 0 | 0 | 0 | 1 |
| [F00823 frontend/tests/auth-flip.test.js](../frontend/tests/auth-flip.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 0 |
| [F00869 frontend/tests/password-recovery.test.js](../frontend/tests/password-recovery.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 1 |
| [F00931 mobile/scripts/check-auth-backend.cjs](../mobile/scripts/check-auth-backend.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00940 mobile/scripts/check-profile-backend.cjs](../mobile/scripts/check-profile-backend.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00941 mobile/scripts/check-profile.cjs](../mobile/scripts/check-profile.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00959 mobile/src/app/account/security.tsx](../mobile/src/app/account/security.tsx) | Mobile Expo | 1 | 0 | 0 | 0 | 3 |
| [F01003 mobile/src/components/auth/auth-field.tsx](../mobile/src/components/auth/auth-field.tsx) | Mobile Expo | 1 | 0 | 0 | 0 | 2 |
| [F01004 mobile/src/components/auth/auth-footer.tsx](../mobile/src/components/auth/auth-footer.tsx) | Mobile Expo | 1 | 1 | 0 | 0 | 1 |
| [F01005 mobile/src/components/auth/auth-header.tsx](../mobile/src/components/auth/auth-header.tsx) | Mobile Expo | 2 | 2 | 0 | 0 | 3 |
| [F01006 mobile/src/components/auth/auth-input.tsx](../mobile/src/components/auth/auth-input.tsx) | Mobile Expo | 3 | 2 | 0 | 19 | 1 |
| [F01007 mobile/src/components/auth/auth-screen-layout.tsx](../mobile/src/components/auth/auth-screen-layout.tsx) | Mobile Expo | 2 | 0 | 0 | 1 | 1 |
| [F01008 mobile/src/components/auth/auth-screen.tsx](../mobile/src/components/auth/auth-screen.tsx) | Mobile Expo | 1 | 0 | 0 | 0 | 2 |
| [F01009 mobile/src/components/auth/google-sign-in-button.tsx](../mobile/src/components/auth/google-sign-in-button.tsx) | Mobile Expo | 2 | 3 | 0 | 1 | 5 |
| [F01010 mobile/src/components/auth/google-sign-in-button.web.tsx](../mobile/src/components/auth/google-sign-in-button.web.tsx) | Mobile Expo | 5 | 1 | 0 | 0 | 2 |
| [F01011 mobile/src/components/auth/google-sign-in.types.ts](../mobile/src/components/auth/google-sign-in.types.ts) | Mobile Expo | 0 | 0 | 0 | 2 | 1 |
| [F01012 mobile/src/components/auth/hero-illustration.tsx](../mobile/src/components/auth/hero-illustration.tsx) | Mobile Expo | 1 | 0 | 0 | 0 | 2 |
| [F01013 mobile/src/components/auth/inline-error.tsx](../mobile/src/components/auth/inline-error.tsx) | Mobile Expo | 1 | 0 | 0 | 41 | 1 |
| [F01014 mobile/src/components/auth/login-view.tsx](../mobile/src/components/auth/login-view.tsx) | Mobile Expo | 4 | 11 | 0 | 2 | 11 |
| [F01015 mobile/src/components/auth/password-input.tsx](../mobile/src/components/auth/password-input.tsx) | Mobile Expo | 2 | 1 | 0 | 4 | 2 |
| [F01016 mobile/src/components/auth/primary-button.tsx](../mobile/src/components/auth/primary-button.tsx) | Mobile Expo | 1 | 1 | 0 | 30 | 1 |
| [F01017 mobile/src/components/auth/register-view.tsx](../mobile/src/components/auth/register-view.tsx) | Mobile Expo | 4 | 15 | 0 | 2 | 8 |
| [F01018 mobile/src/components/auth/tokens.ts](../mobile/src/components/auth/tokens.ts) | Mobile Expo | 0 | 0 | 0 | 135 | 0 |
| [F01095 mobile/src/components/profile/password-form.tsx](../mobile/src/components/profile/password-form.tsx) | Mobile Expo | 4 | 5 | 0 | 2 | 7 |
| [F01096 mobile/src/components/profile/phone-otp-dialog.tsx](../mobile/src/components/profile/phone-otp-dialog.tsx) | Mobile Expo | 3 | 5 | 0 | 1 | 9 |
| [F01097 mobile/src/components/profile/private-profile-gate.tsx](../mobile/src/components/profile/private-profile-gate.tsx) | Mobile Expo | 1 | 1 | 0 | 2 | 4 |
| [F01098 mobile/src/components/profile/profile-ui.tsx](../mobile/src/components/profile/profile-ui.tsx) | Mobile Expo | 7 | 6 | 0 | 14 | 4 |
| [F01122 mobile/src/context/auth-context.tsx](../mobile/src/context/auth-context.tsx) | Mobile Expo | 2 | 0 | 0 | 54 | 1 |
| [F01139 mobile/src/services/auth.ts](../mobile/src/services/auth.ts) | Mobile Expo | 40 | 0 | 0 | 47 | 0 |
| [F01214 mobile/tests/auth.test.ts](../mobile/tests/auth.test.ts) | Kiểm thử | 28 | 0 | 0 | 0 | 1 |
| [F01242 scraper-python/auth.py](../scraper-python/auth.py) | Dịch vụ thu thập bài đăng | 8 | 0 | 0 | 1 | 0 |
| [F01339 src/main/java/org/hlrcs/configuration/SecurityConfig.java](../src/main/java/org/hlrcs/configuration/SecurityConfig.java) | Backend Spring Boot | 7 | 0 | 0 | 0 | 4 |
| [F01346 src/main/java/org/hlrcs/controller/AuthController.java](../src/main/java/org/hlrcs/controller/AuthController.java) | Backend Spring Boot | 10 | 0 | 9 | 0 | 11 |
| [F01381 src/main/java/org/hlrcs/controller/PasswordResetController.java](../src/main/java/org/hlrcs/controller/PasswordResetController.java) | Backend Spring Boot | 6 | 0 | 6 | 0 | 3 |
| [F01442 src/main/java/org/hlrcs/dto/request/ChangePasswordRequest.java](../src/main/java/org/hlrcs/dto/request/ChangePasswordRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01452 src/main/java/org/hlrcs/dto/request/PasswordResetRequests.java](../src/main/java/org/hlrcs/dto/request/PasswordResetRequests.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 0 |
| [F01474 src/main/java/org/hlrcs/dto/request/UpdateProfileRequest.java](../src/main/java/org/hlrcs/dto/request/UpdateProfileRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01481 src/main/java/org/hlrcs/dto/response/AuthResponse.java](../src/main/java/org/hlrcs/dto/response/AuthResponse.java) | Backend Spring Boot | 0 | 0 | 0 | 4 | 2 |
| [F01493 src/main/java/org/hlrcs/dto/response/UserProfileResponse.java](../src/main/java/org/hlrcs/dto/response/UserProfileResponse.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 2 |
| [F01530 src/main/java/org/hlrcs/entity/PasswordResetChallenge.java](../src/main/java/org/hlrcs/entity/PasswordResetChallenge.java) | Backend Spring Boot | 1 | 0 | 0 | 3 | 0 |
| [F01654 src/main/java/org/hlrcs/repository/PasswordResetChallengeRepository.java](../src/main/java/org/hlrcs/repository/PasswordResetChallengeRepository.java) | Backend Spring Boot | 2 | 0 | 0 | 1 | 1 |
| [F01707 src/main/java/org/hlrcs/repository/UserRepository.java](../src/main/java/org/hlrcs/repository/UserRepository.java) | Backend Spring Boot | 20 | 0 | 0 | 66 | 1 |
| [F01712 src/main/java/org/hlrcs/security/CustomAccessDeniedHandler.java](../src/main/java/org/hlrcs/security/CustomAccessDeniedHandler.java) | Backend Spring Boot | 2 | 0 | 0 | 1 | 2 |
| [F01713 src/main/java/org/hlrcs/security/CustomUserDetails.java](../src/main/java/org/hlrcs/security/CustomUserDetails.java) | Backend Spring Boot | 8 | 0 | 0 | 2 | 2 |
| [F01714 src/main/java/org/hlrcs/security/CustomUserDetailsService.java](../src/main/java/org/hlrcs/security/CustomUserDetailsService.java) | Backend Spring Boot | 3 | 0 | 0 | 2 | 6 |
| [F01715 src/main/java/org/hlrcs/security/GoogleTokenVerifier.java](../src/main/java/org/hlrcs/security/GoogleTokenVerifier.java) | Backend Spring Boot | 3 | 0 | 0 | 4 | 1 |
| [F01716 src/main/java/org/hlrcs/security/GoogleUserInfo.java](../src/main/java/org/hlrcs/security/GoogleUserInfo.java) | Backend Spring Boot | 0 | 0 | 0 | 4 | 0 |
| [F01717 src/main/java/org/hlrcs/security/JwtAuthenticationEntryPoint.java](../src/main/java/org/hlrcs/security/JwtAuthenticationEntryPoint.java) | Backend Spring Boot | 2 | 0 | 0 | 1 | 2 |
| [F01718 src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java](../src/main/java/org/hlrcs/security/JwtAuthenticationFilter.java) | Backend Spring Boot | 4 | 0 | 0 | 1 | 4 |
| [F01719 src/main/java/org/hlrcs/security/JwtTokenProvider.java](../src/main/java/org/hlrcs/security/JwtTokenProvider.java) | Backend Spring Boot | 7 | 0 | 0 | 34 | 1 |
| [F01725 src/main/java/org/hlrcs/service/AuthService.java](../src/main/java/org/hlrcs/service/AuthService.java) | Backend Spring Boot | 10 | 0 | 0 | 85 | 9 |
| [F01798 src/main/java/org/hlrcs/service/PasswordResetService.java](../src/main/java/org/hlrcs/service/PasswordResetService.java) | Backend Spring Boot | 9 | 0 | 0 | 1 | 10 |
| [F01799 src/main/java/org/hlrcs/service/PasswordRules.java](../src/main/java/org/hlrcs/service/PasswordRules.java) | Backend Spring Boot | 3 | 0 | 0 | 0 | 1 |
| [F01804 src/main/java/org/hlrcs/service/PhoneOtpProvider.java](../src/main/java/org/hlrcs/service/PhoneOtpProvider.java) | Backend Spring Boot | 5 | 0 | 0 | 12 | 1 |
| [F01875 src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java](../src/main/java/org/hlrcs/service/impl/AuthServiceImpl.java) | Backend Spring Boot | 12 | 0 | 0 | 0 | 26 |
| [F01876 src/main/java/org/hlrcs/service/impl/DisabledPhoneOtpProvider.java](../src/main/java/org/hlrcs/service/impl/DisabledPhoneOtpProvider.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 2 |
| [F01877 src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java](../src/main/java/org/hlrcs/service/impl/EsmsPhoneOtpProvider.java) | Backend Spring Boot | 5 | 0 | 0 | 1 | 3 |
| [F01878 src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java](../src/main/java/org/hlrcs/service/impl/TwilioPhoneOtpProvider.java) | Backend Spring Boot | 6 | 0 | 0 | 0 | 2 |
| [F01911 src/test/java/org/hlrcs/GoogleAuthTests.java](../src/test/java/org/hlrcs/GoogleAuthTests.java) | Kiểm thử | 8 | 0 | 0 | 0 | 7 |
| [F01921 src/test/java/org/hlrcs/PasswordRecoveryTests.java](../src/test/java/org/hlrcs/PasswordRecoveryTests.java) | Kiểm thử | 25 | 0 | 0 | 0 | 6 |
| [F01924 src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java) | Kiểm thử | 35 | 0 | 0 | 0 | 6 |
| [F01997 src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java](../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java) | Kiểm thử | 7 | 0 | 0 | 0 | 3 |

## M07 · Gói chủ trọ và quản trị

| ID và nguồn | Phạm vi | Hàm | UI | API Spring | Tham chiếu đến | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [F00037 frontend/scripts/check-admin-and-role-login.cjs](../frontend/scripts/check-admin-and-role-login.cjs) | Cấu hình và vận hành | 4 | 0 | 0 | 0 | 0 |
| [F00055 frontend/scripts/check-host-dashboard-mobile.cjs](../frontend/scripts/check-host-dashboard-mobile.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00056 frontend/scripts/check-host-dashboard.cjs](../frontend/scripts/check-host-dashboard.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00143 frontend/src/components/AdminServiceSummary.jsx](../frontend/src/components/AdminServiceSummary.jsx) | Web React | 3 | 3 | 0 | 1 | 4 |
| [F00192 frontend/src/components/HostPlanCard.jsx](../frontend/src/components/HostPlanCard.jsx) | Web React | 3 | 3 | 0 | 0 | 1 |
| [F00193 frontend/src/components/HostPlans.jsx](../frontend/src/components/HostPlans.jsx) | Web React | 21 | 16 | 0 | 15 | 15 |
| [F00273 frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx](../frontend/src/components/admin-plans/AdminPlanCatalogCard.jsx) | Web React | 1 | 2 | 0 | 1 | 2 |
| [F00274 frontend/src/components/admin-plans/AssignPlanDrawer.jsx](../frontend/src/components/admin-plans/AssignPlanDrawer.jsx) | Web React | 11 | 11 | 0 | 1 | 4 |
| [F00275 frontend/src/components/admin-plans/CreatePlanShortcutCard.jsx](../frontend/src/components/admin-plans/CreatePlanShortcutCard.jsx) | Web React | 1 | 1 | 0 | 1 | 0 |
| [F00276 frontend/src/components/admin-plans/HostSubscriptionTable.jsx](../frontend/src/components/admin-plans/HostSubscriptionTable.jsx) | Web React | 9 | 16 | 0 | 1 | 2 |
| [F00277 frontend/src/components/admin-plans/PlanDescriptionAssist.jsx](../frontend/src/components/admin-plans/PlanDescriptionAssist.jsx) | Web React | 2 | 3 | 0 | 1 | 2 |
| [F00278 frontend/src/components/admin-plans/PlanFormDialog.jsx](../frontend/src/components/admin-plans/PlanFormDialog.jsx) | Web React | 10 | 14 | 0 | 1 | 5 |
| [F00279 frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx](../frontend/src/components/admin-plans/RevokeSubscriptionDialog.jsx) | Web React | 2 | 3 | 0 | 1 | 3 |
| [F00280 frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx](../frontend/src/components/admin-plans/SubscriptionHistoryTable.jsx) | Web React | 4 | 7 | 0 | 1 | 3 |
| [F00281 frontend/src/components/admin-plans/admin-plan-helpers.js](../frontend/src/components/admin-plans/admin-plan-helpers.js) | Web React | 13 | 0 | 0 | 6 | 1 |
| [F00399 frontend/src/components/subscription/FeatureUpgradeGate.jsx](../frontend/src/components/subscription/FeatureUpgradeGate.jsx) | Web React | 5 | 3 | 0 | 2 | 2 |
| [F00400 frontend/src/components/subscription/HostPlanCheckout.jsx](../frontend/src/components/subscription/HostPlanCheckout.jsx) | Web React | 17 | 3 | 0 | 1 | 4 |
| [F00402 frontend/src/components/subscription/PlanFeatureList.jsx](../frontend/src/components/subscription/PlanFeatureList.jsx) | Web React | 1 | 0 | 0 | 2 | 1 |
| [F00405 frontend/src/components/subscription/SubscriptionPlanCard.jsx](../frontend/src/components/subscription/SubscriptionPlanCard.jsx) | Web React | 1 | 2 | 0 | 1 | 2 |
| [F00406 frontend/src/components/subscription/SubscriptionSkeleton.jsx](../frontend/src/components/subscription/SubscriptionSkeleton.jsx) | Web React | 1 | 0 | 0 | 1 | 0 |
| [F00407 frontend/src/components/subscription/UpgradeConsultationCard.jsx](../frontend/src/components/subscription/UpgradeConsultationCard.jsx) | Web React | 1 | 1 | 0 | 1 | 1 |
| [F00408 frontend/src/components/subscription/feature-gate-config.js](../frontend/src/components/subscription/feature-gate-config.js) | Web React | 4 | 0 | 0 | 3 | 1 |
| [F00410 frontend/src/components/subscription/subscription-helpers.js](../frontend/src/components/subscription/subscription-helpers.js) | Web React | 12 | 0 | 0 | 19 | 0 |
| [F00473 frontend/src/pages/admin/AdminDashboardPage.jsx](../frontend/src/pages/admin/AdminDashboardPage.jsx) | Web React | 15 | 26 | 0 | 1 | 12 |
| [F00474 frontend/src/pages/admin/AdminHostPlansPage.jsx](../frontend/src/pages/admin/AdminHostPlansPage.jsx) | Web React | 9 | 21 | 0 | 1 | 13 |
| [F00475 frontend/src/pages/admin/StaffAccountForm.jsx](../frontend/src/pages/admin/StaffAccountForm.jsx) | Web React | 2 | 4 | 0 | 1 | 2 |
| [F00480 frontend/src/pages/host/HostDashboardPage.jsx](../frontend/src/pages/host/HostDashboardPage.jsx) | Web React | 5 | 19 | 0 | 1 | 9 |
| [F00523 frontend/src/pages/staff/StaffDashboardPage.jsx](../frontend/src/pages/staff/StaffDashboardPage.jsx) | Web React | 2 | 5 | 0 | 1 | 5 |
| [F00537 frontend/src/routing/admin-navigation.js](../frontend/src/routing/admin-navigation.js) | Web React | 1 | 0 | 0 | 2 | 0 |
| [F00546 frontend/src/services/admin.js](../frontend/src/services/admin.js) | Web React | 5 | 0 | 0 | 2 | 1 |
| [F00643 frontend/src/styles/admin-dashboard.css](../frontend/src/styles/admin-dashboard.css) | Web React | 0 | 0 | 0 | 3 | 0 |
| [F00644 frontend/src/styles/admin-host-plans.css](../frontend/src/styles/admin-host-plans.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00685 frontend/src/styles/host-dashboard-mobile.css](../frontend/src/styles/host-dashboard-mobile.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00686 frontend/src/styles/host-dashboard-page.css](../frontend/src/styles/host-dashboard-page.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00687 frontend/src/styles/host-dashboard.css](../frontend/src/styles/host-dashboard.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00694 frontend/src/styles/host-plans.css](../frontend/src/styles/host-plans.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00716 frontend/src/styles/host-subscription.css](../frontend/src/styles/host-subscription.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00793 frontend/src/styles/staff-dashboard.css](../frontend/src/styles/staff-dashboard.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00819 frontend/tests/admin-host-plans.test.js](../frontend/tests/admin-host-plans.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00855 frontend/tests/host-subscription.test.js](../frontend/tests/host-subscription.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 2 |
| [F01054 mobile/src/components/host/landlord-dashboard.tsx](../mobile/src/components/host/landlord-dashboard.tsx) | Mobile Expo | 5 | 15 | 0 | 0 | 7 |
| [F01302 sql/migrations/20261203_host_freemium.sql](../sql/migrations/20261203_host_freemium.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01303 sql/migrations/20261203_host_plan_catalog.sql](../sql/migrations/20261203_host_plan_catalog.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01332 src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java](../src/main/java/org/hlrcs/configuration/HostPlanConfiguration.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 2 |
| [F01333 src/main/java/org/hlrcs/configuration/HostPlanConflictAdvice.java](../src/main/java/org/hlrcs/configuration/HostPlanConflictAdvice.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 2 |
| [F01334 src/main/java/org/hlrcs/configuration/HostPlanDefaults.java](../src/main/java/org/hlrcs/configuration/HostPlanDefaults.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 1 |
| [F01345 src/main/java/org/hlrcs/controller/AdminOverviewController.java](../src/main/java/org/hlrcs/controller/AdminOverviewController.java) | Backend Spring Boot | 6 | 0 | 6 | 0 | 8 |
| [F01364 src/main/java/org/hlrcs/controller/HostDashboardController.java](../src/main/java/org/hlrcs/controller/HostDashboardController.java) | Backend Spring Boot | 2 | 0 | 2 | 0 | 4 |
| [F01368 src/main/java/org/hlrcs/controller/HostPlanController.java](../src/main/java/org/hlrcs/controller/HostPlanController.java) | Backend Spring Boot | 11 | 0 | 11 | 1 | 5 |
| [F01369 src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java](../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java) | Backend Spring Boot | 4 | 0 | 4 | 0 | 2 |
| [F01485 src/main/java/org/hlrcs/dto/response/HostDashboardResponse.java](../src/main/java/org/hlrcs/dto/response/HostDashboardResponse.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01519 src/main/java/org/hlrcs/entity/HostPlan.java](../src/main/java/org/hlrcs/entity/HostPlan.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01520 src/main/java/org/hlrcs/entity/HostPlanPurchase.java](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01521 src/main/java/org/hlrcs/entity/HostSubscription.java](../src/main/java/org/hlrcs/entity/HostSubscription.java) | Backend Spring Boot | 0 | 0 | 0 | 4 | 0 |
| [F01644 src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java](../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java) | Backend Spring Boot | 4 | 0 | 0 | 2 | 2 |
| [F01645 src/main/java/org/hlrcs/repository/HostPlanRepository.java](../src/main/java/org/hlrcs/repository/HostPlanRepository.java) | Backend Spring Boot | 1 | 0 | 0 | 4 | 1 |
| [F01646 src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java](../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java) | Backend Spring Boot | 7 | 0 | 0 | 4 | 1 |
| [F01724 src/main/java/org/hlrcs/service/AdminOverviewService.java](../src/main/java/org/hlrcs/service/AdminOverviewService.java) | Backend Spring Boot | 11 | 0 | 0 | 1 | 7 |
| [F01774 src/main/java/org/hlrcs/service/HostDashboardService.java](../src/main/java/org/hlrcs/service/HostDashboardService.java) | Backend Spring Boot | 2 | 0 | 0 | 2 | 14 |
| [F01777 src/main/java/org/hlrcs/service/HostPlanDescriptionService.java](../src/main/java/org/hlrcs/service/HostPlanDescriptionService.java) | Backend Spring Boot | 4 | 0 | 0 | 2 | 6 |
| [F01778 src/main/java/org/hlrcs/service/HostPlanPurchaseService.java](../src/main/java/org/hlrcs/service/HostPlanPurchaseService.java) | Backend Spring Boot | 16 | 0 | 0 | 10 | 17 |
| [F01779 src/main/java/org/hlrcs/service/HostPlanService.java](../src/main/java/org/hlrcs/service/HostPlanService.java) | Backend Spring Boot | 24 | 0 | 0 | 14 | 11 |
| [F01885 src/test/java/org/hlrcs/AdminOverviewTests.java](../src/test/java/org/hlrcs/AdminOverviewTests.java) | Kiểm thử | 18 | 0 | 0 | 0 | 5 |
| [F01913 src/test/java/org/hlrcs/HostDashboardTests.java](../src/test/java/org/hlrcs/HostDashboardTests.java) | Kiểm thử | 111 | 0 | 0 | 0 | 11 |
| [F01914 src/test/java/org/hlrcs/HostPlanPayOsTests.java](../src/test/java/org/hlrcs/HostPlanPayOsTests.java) | Kiểm thử | 9 | 0 | 0 | 0 | 13 |
| [F01975 src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java](../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java) | Kiểm thử | 5 | 0 | 0 | 0 | 6 |
| [F01976 src/test/java/org/hlrcs/service/HostPlanTransitionTests.java](../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java) | Kiểm thử | 6 | 0 | 0 | 0 | 14 |

## M08 · Cộng đồng và kiểm duyệt

| ID và nguồn | Phạm vi | Hàm | UI | API Spring | Tham chiếu đến | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [F00043 frontend/scripts/check-community-price.cjs](../frontend/scripts/check-community-price.cjs) | Cấu hình và vận hành | 5 | 0 | 0 | 0 | 0 |
| [F00044 frontend/scripts/check-community-prototype.cjs](../frontend/scripts/check-community-prototype.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00045 frontend/scripts/check-community.cjs](../frontend/scripts/check-community.cjs) | Cấu hình và vận hành | 5 | 0 | 0 | 0 | 0 |
| [F00125 frontend/scripts/check-staff-community-prototype.cjs](../frontend/scripts/check-staff-community-prototype.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00147 frontend/src/components/CollectedPostsFeed.jsx](../frontend/src/components/CollectedPostsFeed.jsx) | Web React | 7 | 9 | 0 | 2 | 3 |
| [F00148 frontend/src/components/CommunityCommentHistoryDialog.jsx](../frontend/src/components/CommunityCommentHistoryDialog.jsx) | Web React | 1 | 4 | 0 | 1 | 3 |
| [F00149 frontend/src/components/CommunityCommentReportDialog.jsx](../frontend/src/components/CommunityCommentReportDialog.jsx) | Web React | 3 | 6 | 0 | 1 | 4 |
| [F00150 frontend/src/components/CommunityFeedCard.jsx](../frontend/src/components/CommunityFeedCard.jsx) | Web React | 2 | 2 | 0 | 3 | 6 |
| [F00151 frontend/src/components/CommunityFooter.jsx](../frontend/src/components/CommunityFooter.jsx) | Web React | 2 | 2 | 0 | 3 | 0 |
| [F00152 frontend/src/components/CommunityImageViewer.jsx](../frontend/src/components/CommunityImageViewer.jsx) | Web React | 6 | 7 | 0 | 3 | 2 |
| [F00155 frontend/src/components/CommunityPhoneDialog.jsx](../frontend/src/components/CommunityPhoneDialog.jsx) | Web React | 2 | 4 | 0 | 1 | 3 |
| [F00156 frontend/src/components/CommunityPostComments.jsx](../frontend/src/components/CommunityPostComments.jsx) | Web React | 24 | 50 | 0 | 3 | 6 |
| [F00157 frontend/src/components/CommunityPostContactLinks.jsx](../frontend/src/components/CommunityPostContactLinks.jsx) | Web React | 1 | 1 | 0 | 3 | 2 |
| [F00158 frontend/src/components/CommunityPostDescription.jsx](../frontend/src/components/CommunityPostDescription.jsx) | Web React | 4 | 1 | 0 | 2 | 2 |
| [F00159 frontend/src/components/CommunityPostEditor.jsx](../frontend/src/components/CommunityPostEditor.jsx) | Web React | 8 | 5 | 0 | 1 | 1 |
| [F00160 frontend/src/components/CommunityPostFooter.jsx](../frontend/src/components/CommunityPostFooter.jsx) | Web React | 4 | 9 | 0 | 2 | 5 |
| [F00161 frontend/src/components/CommunityPostImage.jsx](../frontend/src/components/CommunityPostImage.jsx) | Web React | 3 | 3 | 0 | 4 | 1 |
| [F00162 frontend/src/components/CommunityPostMedia.jsx](../frontend/src/components/CommunityPostMedia.jsx) | Web React | 1 | 0 | 0 | 1 | 2 |
| [F00163 frontend/src/components/CommunityPostVideo.jsx](../frontend/src/components/CommunityPostVideo.jsx) | Web React | 2 | 1 | 0 | 4 | 1 |
| [F00164 frontend/src/components/CommunityPrototype.jsx](../frontend/src/components/CommunityPrototype.jsx) | Web React | 9 | 31 | 0 | 1 | 15 |
| [F00165 frontend/src/components/CommunityPrototypeSidebar.jsx](../frontend/src/components/CommunityPrototypeSidebar.jsx) | Web React | 1 | 3 | 0 | 1 | 1 |
| [F00166 frontend/src/components/CommunityReportAiPanel.jsx](../frontend/src/components/CommunityReportAiPanel.jsx) | Web React | 1 | 0 | 0 | 2 | 4 |
| [F00167 frontend/src/components/CommunityReportDialog.jsx](../frontend/src/components/CommunityReportDialog.jsx) | Web React | 3 | 6 | 0 | 1 | 3 |
| [F00168 frontend/src/components/CommunityReportedComments.jsx](../frontend/src/components/CommunityReportedComments.jsx) | Web React | 2 | 4 | 0 | 1 | 3 |
| [F00169 frontend/src/components/CommunityUI.jsx](../frontend/src/components/CommunityUI.jsx) | Web React | 5 | 0 | 0 | 3 | 4 |
| [F00260 frontend/src/components/StaffCommunityReasonDialog.jsx](../frontend/src/components/StaffCommunityReasonDialog.jsx) | Web React | 2 | 5 | 0 | 1 | 2 |
| [F00421 frontend/src/components/useCommunityFeed.js](../frontend/src/components/useCommunityFeed.js) | Web React | 10 | 0 | 0 | 1 | 4 |
| [F00422 frontend/src/components/useCommunityLive.js](../frontend/src/components/useCommunityLive.js) | Web React | 2 | 0 | 0 | 16 | 0 |
| [F00445 frontend/src/fixtures/mockCommunityData.js](../frontend/src/fixtures/mockCommunityData.js) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00463 frontend/src/pages/CommunityCommentReportsPage.jsx](../frontend/src/pages/CommunityCommentReportsPage.jsx) | Web React | 12 | 21 | 0 | 1 | 13 |
| [F00464 frontend/src/pages/CommunityReportsPage.jsx](../frontend/src/pages/CommunityReportsPage.jsx) | Web React | 15 | 22 | 0 | 1 | 10 |
| [F00484 frontend/src/pages/host/HostPostTemplatesPage.jsx](../frontend/src/pages/host/HostPostTemplatesPage.jsx) | Web React | 10 | 8 | 0 | 1 | 6 |
| [F00502 frontend/src/pages/public/CollectedPostsPage.jsx](../frontend/src/pages/public/CollectedPostsPage.jsx) | Web React | 1 | 2 | 0 | 1 | 8 |
| [F00503 frontend/src/pages/public/CommunityPage.jsx](../frontend/src/pages/public/CommunityPage.jsx) | Web React | 18 | 36 | 0 | 1 | 26 |
| [F00520 frontend/src/pages/staff/StaffCollectedPostsPage.jsx](../frontend/src/pages/staff/StaffCollectedPostsPage.jsx) | Web React | 7 | 15 | 0 | 1 | 5 |
| [F00521 frontend/src/pages/staff/StaffCommunityModerationDetailPage.jsx](../frontend/src/pages/staff/StaffCommunityModerationDetailPage.jsx) | Web React | 4 | 13 | 0 | 1 | 13 |
| [F00522 frontend/src/pages/staff/StaffCommunityModerationPage.jsx](../frontend/src/pages/staff/StaffCommunityModerationPage.jsx) | Web React | 7 | 17 | 0 | 1 | 9 |
| [F00551 frontend/src/services/collected-posts.js](../frontend/src/services/collected-posts.js) | Web React | 5 | 0 | 0 | 3 | 1 |
| [F00552 frontend/src/services/comment-tree.js](../frontend/src/services/comment-tree.js) | Web React | 2 | 0 | 0 | 2 | 0 |
| [F00553 frontend/src/services/community-comment-reports.js](../frontend/src/services/community-comment-reports.js) | Web React | 11 | 0 | 0 | 5 | 2 |
| [F00554 frontend/src/services/community-feed.js](../frontend/src/services/community-feed.js) | Web React | 2 | 0 | 0 | 3 | 2 |
| [F00555 frontend/src/services/community-images.js](../frontend/src/services/community-images.js) | Web React | 2 | 0 | 0 | 4 | 0 |
| [F00556 frontend/src/services/community-live.js](../frontend/src/services/community-live.js) | Web React | 2 | 0 | 0 | 2 | 1 |
| [F00557 frontend/src/services/community-load.js](../frontend/src/services/community-load.js) | Web React | 4 | 0 | 0 | 3 | 0 |
| [F00559 frontend/src/services/community-prototype.js](../frontend/src/services/community-prototype.js) | Web React | 5 | 0 | 0 | 6 | 0 |
| [F00560 frontend/src/services/community-reports.js](../frontend/src/services/community-reports.js) | Web React | 12 | 0 | 0 | 6 | 2 |
| [F00561 frontend/src/services/community-text-format.js](../frontend/src/services/community-text-format.js) | Web React | 5 | 0 | 0 | 2 | 0 |
| [F00562 frontend/src/services/community-videos.js](../frontend/src/services/community-videos.js) | Web React | 3 | 0 | 0 | 4 | 0 |
| [F00563 frontend/src/services/community.js](../frontend/src/services/community.js) | Web React | 35 | 0 | 0 | 16 | 2 |
| [F00586 frontend/src/services/post-templates.js](../frontend/src/services/post-templates.js) | Web React | 2 | 0 | 0 | 2 | 2 |
| [F00628 frontend/src/services/staff-community-view.js](../frontend/src/services/staff-community-view.js) | Web React | 4 | 0 | 0 | 2 | 0 |
| [F00656 frontend/src/styles/collected-posts.css](../frontend/src/styles/collected-posts.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00657 frontend/src/styles/community-comment-reports.css](../frontend/src/styles/community-comment-reports.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00658 frontend/src/styles/community-feed.css](../frontend/src/styles/community-feed.css) | Web React | 0 | 0 | 0 | 3 | 0 |
| [F00659 frontend/src/styles/community-image-viewer.css](../frontend/src/styles/community-image-viewer.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00660 frontend/src/styles/community-mobile.css](../frontend/src/styles/community-mobile.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00662 frontend/src/styles/community-post-contacts.css](../frontend/src/styles/community-post-contacts.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00663 frontend/src/styles/community-post-description.css](../frontend/src/styles/community-post-description.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00664 frontend/src/styles/community-post-form.css](../frontend/src/styles/community-post-form.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00665 frontend/src/styles/community-prototype-integration.css](../frontend/src/styles/community-prototype-integration.css) | Web React | 0 | 0 | 0 | 3 | 0 |
| [F00666 frontend/src/styles/community-prototype.css](../frontend/src/styles/community-prototype.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00667 frontend/src/styles/community-report-ai.css](../frontend/src/styles/community-report-ai.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00668 frontend/src/styles/community-reports.css](../frontend/src/styles/community-reports.css) | Web React | 0 | 0 | 0 | 4 | 0 |
| [F00669 frontend/src/styles/community-scroll.css](../frontend/src/styles/community-scroll.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00670 frontend/src/styles/community.css](../frontend/src/styles/community.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00695 frontend/src/styles/host-post-templates.css](../frontend/src/styles/host-post-templates.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00789 frontend/src/styles/staff-community-detail.css](../frontend/src/styles/staff-community-detail.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00790 frontend/src/styles/staff-community-integration.css](../frontend/src/styles/staff-community-integration.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00791 frontend/src/styles/staff-community-moderation.css](../frontend/src/styles/staff-community-moderation.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00792 frontend/src/styles/staff-community-prototype.css](../frontend/src/styles/staff-community-prototype.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00827 frontend/tests/collected-posts.test.js](../frontend/tests/collected-posts.test.js) | Kiểm thử | 3 | 0 | 0 | 0 | 1 |
| [F00828 frontend/tests/comment-tree.test.js](../frontend/tests/comment-tree.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00829 frontend/tests/community-comment-reports.test.js](../frontend/tests/community-comment-reports.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 1 |
| [F00830 frontend/tests/community-feed.test.js](../frontend/tests/community-feed.test.js) | Kiểm thử | 3 | 0 | 0 | 0 | 2 |
| [F00831 frontend/tests/community-images.test.js](../frontend/tests/community-images.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 1 |
| [F00832 frontend/tests/community-live.test.js](../frontend/tests/community-live.test.js) | Kiểm thử | 7 | 0 | 0 | 0 | 2 |
| [F00833 frontend/tests/community-load.test.js](../frontend/tests/community-load.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00834 frontend/tests/community-post-form-fields.test.js](../frontend/tests/community-post-form-fields.test.js) | Kiểm thử | 4 | 0 | 0 | 0 | 3 |
| [F00835 frontend/tests/community-prototype.test.js](../frontend/tests/community-prototype.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00836 frontend/tests/community-videos.test.js](../frontend/tests/community-videos.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 1 |
| [F00837 frontend/tests/community.test.js](../frontend/tests/community.test.js) | Kiểm thử | 3 | 0 | 0 | 0 | 1 |
| [F00871 frontend/tests/post-templates.test.js](../frontend/tests/post-templates.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 2 |
| [F00915 frontend/tests/staff-community-view.test.js](../frontend/tests/staff-community-view.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00950 mobile/src/app/(main)/community.tsx](../mobile/src/app/%28main%29/community.tsx) | Mobile Expo | 14 | 36 | 0 | 0 | 10 |
| [F00963 mobile/src/app/community/&#91;postId&#93;.tsx](../mobile/src/app/community/%5BpostId%5D.tsx) | Mobile Expo | 11 | 20 | 0 | 0 | 12 |
| [F00964 mobile/src/app/community/create.tsx](../mobile/src/app/community/create.tsx) | Mobile Expo | 19 | 34 | 0 | 0 | 12 |
| [F00965 mobile/src/app/community/mine.tsx](../mobile/src/app/community/mine.tsx) | Mobile Expo | 8 | 18 | 0 | 0 | 9 |
| [F01020 mobile/src/components/community/community-media.tsx](../mobile/src/components/community/community-media.tsx) | Mobile Expo | 5 | 19 | 0 | 3 | 3 |
| [F01021 mobile/src/components/community/community-post-card.tsx](../mobile/src/components/community/community-post-card.tsx) | Mobile Expo | 2 | 5 | 0 | 1 | 5 |
| [F01022 mobile/src/components/community/community-rich-text.tsx](../mobile/src/components/community/community-rich-text.tsx) | Mobile Expo | 8 | 8 | 0 | 3 | 4 |
| [F01023 mobile/src/components/community/community-sheets.tsx](../mobile/src/components/community/community-sheets.tsx) | Mobile Expo | 13 | 36 | 0 | 4 | 5 |
| [F01140 mobile/src/services/community-api.ts](../mobile/src/services/community-api.ts) | Mobile Expo | 14 | 0 | 0 | 5 | 2 |
| [F01141 mobile/src/services/community-api.web.ts](../mobile/src/services/community-api.web.ts) | Mobile Expo | 10 | 0 | 0 | 0 | 3 |
| [F01142 mobile/src/services/community-draft.ts](../mobile/src/services/community-draft.ts) | Mobile Expo | 4 | 0 | 0 | 2 | 1 |
| [F01143 mobile/src/services/community-draft.web.ts](../mobile/src/services/community-draft.web.ts) | Mobile Expo | 4 | 0 | 0 | 0 | 2 |
| [F01144 mobile/src/services/community.ts](../mobile/src/services/community.ts) | Mobile Expo | 33 | 0 | 0 | 12 | 1 |
| [F01215 mobile/tests/community.test.ts](../mobile/tests/community.test.ts) | Kiểm thử | 3 | 0 | 0 | 0 | 0 |
| [F01243 scraper-python/main.py](../scraper-python/main.py) | Dịch vụ thu thập bài đăng | 22 | 0 | 0 | 1 | 1 |
| [F01244 scraper-python/test_scraper.py](../scraper-python/test_scraper.py) | Kiểm thử | 8 | 0 | 0 | 0 | 1 |
| [F01250 scripts/seed-community-auto-moderation.ps1](../scripts/seed-community-auto-moderation.ps1) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F01258 sql/collected-posts-delete.sql](../sql/collected-posts-delete.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01259 sql/collected-posts.sql](../sql/collected-posts.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01264 sql/migrations/20261028_comment_replies.sql](../sql/migrations/20261028_comment_replies.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01265 sql/migrations/20261028_expand_post_status.sql](../sql/migrations/20261028_expand_post_status.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01266 sql/migrations/20261101_post_social_contacts.sql](../sql/migrations/20261101_post_social_contacts.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01267 sql/migrations/20261105_post_content_format.sql](../sql/migrations/20261105_post_content_format.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01268 sql/migrations/20261105_post_rich_text.sql](../sql/migrations/20261105_post_rich_text.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01299 sql/migrations/20261130_comment_report_ai.sql](../sql/migrations/20261130_comment_report_ai.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01321 sql/seed-community-reports-demo.sql](../sql/seed-community-reports-demo.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01336 src/main/java/org/hlrcs/configuration/PostStatusSchemaMigration.java](../src/main/java/org/hlrcs/configuration/PostStatusSchemaMigration.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 1 |
| [F01349 src/main/java/org/hlrcs/controller/CollectedPostController.java](../src/main/java/org/hlrcs/controller/CollectedPostController.java) | Backend Spring Boot | 11 | 0 | 9 | 0 | 3 |
| [F01350 src/main/java/org/hlrcs/controller/CommunityCommentController.java](../src/main/java/org/hlrcs/controller/CommunityCommentController.java) | Backend Spring Boot | 8 | 0 | 7 | 0 | 4 |
| [F01351 src/main/java/org/hlrcs/controller/CommunityCommentHistoryController.java](../src/main/java/org/hlrcs/controller/CommunityCommentHistoryController.java) | Backend Spring Boot | 1 | 0 | 1 | 0 | 2 |
| [F01352 src/main/java/org/hlrcs/controller/CommunityCommentReportController.java](../src/main/java/org/hlrcs/controller/CommunityCommentReportController.java) | Backend Spring Boot | 9 | 0 | 9 | 0 | 5 |
| [F01353 src/main/java/org/hlrcs/controller/CommunityController.java](../src/main/java/org/hlrcs/controller/CommunityController.java) | Backend Spring Boot | 15 | 0 | 14 | 0 | 6 |
| [F01354 src/main/java/org/hlrcs/controller/CommunityModerationController.java](../src/main/java/org/hlrcs/controller/CommunityModerationController.java) | Backend Spring Boot | 5 | 0 | 5 | 0 | 6 |
| [F01357 src/main/java/org/hlrcs/controller/CommunityReportAiController.java](../src/main/java/org/hlrcs/controller/CommunityReportAiController.java) | Backend Spring Boot | 2 | 0 | 2 | 0 | 2 |
| [F01358 src/main/java/org/hlrcs/controller/CommunityReportController.java](../src/main/java/org/hlrcs/controller/CommunityReportController.java) | Backend Spring Boot | 7 | 0 | 7 | 0 | 4 |
| [F01440 src/main/java/org/hlrcs/dto/CollectedPostDtos.java](../src/main/java/org/hlrcs/dto/CollectedPostDtos.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 0 |
| [F01443 src/main/java/org/hlrcs/dto/request/CommunityCommentRequest.java](../src/main/java/org/hlrcs/dto/request/CommunityCommentRequest.java) | Backend Spring Boot | 1 | 0 | 0 | 3 | 0 |
| [F01444 src/main/java/org/hlrcs/dto/request/CommunityPostRequest.java](../src/main/java/org/hlrcs/dto/request/CommunityPostRequest.java) | Backend Spring Boot | 2 | 0 | 0 | 5 | 0 |
| [F01445 src/main/java/org/hlrcs/dto/request/CommunityReportDecision.java](../src/main/java/org/hlrcs/dto/request/CommunityReportDecision.java) | Backend Spring Boot | 1 | 0 | 0 | 2 | 0 |
| [F01446 src/main/java/org/hlrcs/dto/request/CommunityReportRequest.java](../src/main/java/org/hlrcs/dto/request/CommunityReportRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 4 | 1 |
| [F01447 src/main/java/org/hlrcs/dto/request/CommunityReviewRequest.java](../src/main/java/org/hlrcs/dto/request/CommunityReviewRequest.java) | Backend Spring Boot | 1 | 0 | 0 | 2 | 0 |
| [F01482 src/main/java/org/hlrcs/dto/response/CommunityCommentResponse.java](../src/main/java/org/hlrcs/dto/response/CommunityCommentResponse.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01483 src/main/java/org/hlrcs/dto/response/CommunityPostResponse.java](../src/main/java/org/hlrcs/dto/response/CommunityPostResponse.java) | Backend Spring Boot | 1 | 0 | 0 | 11 | 0 |
| [F01501 src/main/java/org/hlrcs/entity/CollectedPost.java](../src/main/java/org/hlrcs/entity/CollectedPost.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01502 src/main/java/org/hlrcs/entity/Comment.java](../src/main/java/org/hlrcs/entity/Comment.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01503 src/main/java/org/hlrcs/entity/CommunityCommentReport.java](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 2 |
| [F01504 src/main/java/org/hlrcs/entity/CommunityCommentReportAnalysis.java](../src/main/java/org/hlrcs/entity/CommunityCommentReportAnalysis.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01505 src/main/java/org/hlrcs/entity/CommunityCommentRevision.java](../src/main/java/org/hlrcs/entity/CommunityCommentRevision.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01507 src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01508 src/main/java/org/hlrcs/entity/CommunityReportEvidence.java](../src/main/java/org/hlrcs/entity/CommunityReportEvidence.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01509 src/main/java/org/hlrcs/entity/CommunityScan.java](../src/main/java/org/hlrcs/entity/CommunityScan.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 1 |
| [F01527 src/main/java/org/hlrcs/entity/ModerationLog.java](../src/main/java/org/hlrcs/entity/ModerationLog.java) | Backend Spring Boot | 0 | 0 | 0 | 5 | 0 |
| [F01528 src/main/java/org/hlrcs/entity/PassItemPostDetail.java](../src/main/java/org/hlrcs/entity/PassItemPostDetail.java) | Backend Spring Boot | 0 | 0 | 0 | 0 | 0 |
| [F01534 src/main/java/org/hlrcs/entity/Post.java](../src/main/java/org/hlrcs/entity/Post.java) | Backend Spring Boot | 1 | 0 | 0 | 10 | 2 |
| [F01535 src/main/java/org/hlrcs/entity/PostMedia.java](../src/main/java/org/hlrcs/entity/PostMedia.java) | Backend Spring Boot | 0 | 0 | 0 | 5 | 1 |
| [F01594 src/main/java/org/hlrcs/entity/enums/CommunityReportReason.java](../src/main/java/org/hlrcs/entity/enums/CommunityReportReason.java) | Backend Spring Boot | 1 | 0 | 0 | 2 | 0 |
| [F01597 src/main/java/org/hlrcs/entity/enums/PostStatus.java](../src/main/java/org/hlrcs/entity/enums/PostStatus.java) | Backend Spring Boot | 0 | 0 | 0 | 11 | 0 |
| [F01598 src/main/java/org/hlrcs/entity/enums/PostType.java](../src/main/java/org/hlrcs/entity/enums/PostType.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01626 src/main/java/org/hlrcs/repository/CollectedPostRepository.java](../src/main/java/org/hlrcs/repository/CollectedPostRepository.java) | Backend Spring Boot | 5 | 0 | 0 | 2 | 1 |
| [F01627 src/main/java/org/hlrcs/repository/CommentRepository.java](../src/main/java/org/hlrcs/repository/CommentRepository.java) | Backend Spring Boot | 21 | 0 | 0 | 6 | 2 |
| [F01628 src/main/java/org/hlrcs/repository/CommunityCommentReportAnalysisRepository.java](../src/main/java/org/hlrcs/repository/CommunityCommentReportAnalysisRepository.java) | Backend Spring Boot | 0 | 0 | 0 | 0 | 1 |
| [F01629 src/main/java/org/hlrcs/repository/CommunityCommentReportRepository.java](../src/main/java/org/hlrcs/repository/CommunityCommentReportRepository.java) | Backend Spring Boot | 25 | 0 | 0 | 3 | 2 |
| [F01630 src/main/java/org/hlrcs/repository/CommunityCommentRevisionRepository.java](../src/main/java/org/hlrcs/repository/CommunityCommentRevisionRepository.java) | Backend Spring Boot | 2 | 0 | 0 | 1 | 1 |
| [F01632 src/main/java/org/hlrcs/repository/CommunityReportAnalysisRepository.java](../src/main/java/org/hlrcs/repository/CommunityReportAnalysisRepository.java) | Backend Spring Boot | 5 | 0 | 0 | 2 | 2 |
| [F01633 src/main/java/org/hlrcs/repository/CommunityReportEvidenceRepository.java](../src/main/java/org/hlrcs/repository/CommunityReportEvidenceRepository.java) | Backend Spring Boot | 0 | 0 | 0 | 0 | 1 |
| [F01634 src/main/java/org/hlrcs/repository/CommunityScanRepository.java](../src/main/java/org/hlrcs/repository/CommunityScanRepository.java) | Backend Spring Boot | 8 | 0 | 0 | 4 | 2 |
| [F01652 src/main/java/org/hlrcs/repository/ModerationLogRepository.java](../src/main/java/org/hlrcs/repository/ModerationLogRepository.java) | Backend Spring Boot | 3 | 0 | 0 | 16 | 1 |
| [F01658 src/main/java/org/hlrcs/repository/PostMediaRepository.java](../src/main/java/org/hlrcs/repository/PostMediaRepository.java) | Backend Spring Boot | 5 | 0 | 0 | 7 | 2 |
| [F01659 src/main/java/org/hlrcs/repository/PostRepository.java](../src/main/java/org/hlrcs/repository/PostRepository.java) | Backend Spring Boot | 14 | 0 | 0 | 21 | 2 |
| [F01734 src/main/java/org/hlrcs/service/CollectedPostService.java](../src/main/java/org/hlrcs/service/CollectedPostService.java) | Backend Spring Boot | 6 | 0 | 0 | 1 | 5 |
| [F01735 src/main/java/org/hlrcs/service/CommunityAutoModeration.java](../src/main/java/org/hlrcs/service/CommunityAutoModeration.java) | Backend Spring Boot | 14 | 0 | 0 | 4 | 12 |
| [F01736 src/main/java/org/hlrcs/service/CommunityCommentHistoryService.java](../src/main/java/org/hlrcs/service/CommunityCommentHistoryService.java) | Backend Spring Boot | 3 | 0 | 0 | 2 | 5 |
| [F01737 src/main/java/org/hlrcs/service/CommunityCommentReportAiPolicy.java](../src/main/java/org/hlrcs/service/CommunityCommentReportAiPolicy.java) | Backend Spring Boot | 6 | 0 | 0 | 0 | 0 |
| [F01738 src/main/java/org/hlrcs/service/CommunityCommentReportAssistant.java](../src/main/java/org/hlrcs/service/CommunityCommentReportAssistant.java) | Backend Spring Boot | 17 | 0 | 0 | 2 | 7 |
| [F01739 src/main/java/org/hlrcs/service/CommunityCommentReportService.java](../src/main/java/org/hlrcs/service/CommunityCommentReportService.java) | Backend Spring Boot | 17 | 0 | 0 | 1 | 6 |
| [F01740 src/main/java/org/hlrcs/service/CommunityCommentService.java](../src/main/java/org/hlrcs/service/CommunityCommentService.java) | Backend Spring Boot | 21 | 0 | 0 | 2 | 14 |
| [F01741 src/main/java/org/hlrcs/service/CommunityFeedService.java](../src/main/java/org/hlrcs/service/CommunityFeedService.java) | Backend Spring Boot | 9 | 0 | 0 | 1 | 10 |
| [F01742 src/main/java/org/hlrcs/service/CommunityImageService.java](../src/main/java/org/hlrcs/service/CommunityImageService.java) | Backend Spring Boot | 7 | 0 | 0 | 2 | 12 |
| [F01746 src/main/java/org/hlrcs/service/CommunityPostFormatting.java](../src/main/java/org/hlrcs/service/CommunityPostFormatting.java) | Backend Spring Boot | 4 | 0 | 0 | 0 | 1 |
| [F01749 src/main/java/org/hlrcs/service/CommunityReportAiPolicy.java](../src/main/java/org/hlrcs/service/CommunityReportAiPolicy.java) | Backend Spring Boot | 7 | 0 | 0 | 0 | 0 |
| [F01750 src/main/java/org/hlrcs/service/CommunityReportArchive.java](../src/main/java/org/hlrcs/service/CommunityReportArchive.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 4 |
| [F01751 src/main/java/org/hlrcs/service/CommunityReportAssistant.java](../src/main/java/org/hlrcs/service/CommunityReportAssistant.java) | Backend Spring Boot | 21 | 0 | 0 | 3 | 7 |
| [F01752 src/main/java/org/hlrcs/service/CommunityReportService.java](../src/main/java/org/hlrcs/service/CommunityReportService.java) | Backend Spring Boot | 19 | 0 | 0 | 7 | 12 |
| [F01753 src/main/java/org/hlrcs/service/CommunityReportSnapshot.java](../src/main/java/org/hlrcs/service/CommunityReportSnapshot.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 1 |
| [F01754 src/main/java/org/hlrcs/service/CommunityReportSubmitted.java](../src/main/java/org/hlrcs/service/CommunityReportSubmitted.java) | Backend Spring Boot | 0 | 0 | 0 | 0 | 0 |
| [F01755 src/main/java/org/hlrcs/service/CommunityService.java](../src/main/java/org/hlrcs/service/CommunityService.java) | Backend Spring Boot | 22 | 0 | 0 | 7 | 13 |
| [F01756 src/main/java/org/hlrcs/service/CommunityVideoService.java](../src/main/java/org/hlrcs/service/CommunityVideoService.java) | Backend Spring Boot | 5 | 0 | 0 | 3 | 7 |
| [F01768 src/main/java/org/hlrcs/service/FacebookScraperClient.java](../src/main/java/org/hlrcs/service/FacebookScraperClient.java) | Backend Spring Boot | 5 | 0 | 0 | 3 | 1 |
| [F01771 src/main/java/org/hlrcs/service/GeminiCommunityScanner.java](../src/main/java/org/hlrcs/service/GeminiCommunityScanner.java) | Backend Spring Boot | 15 | 0 | 0 | 9 | 3 |
| [F01891 src/test/java/org/hlrcs/CollectedPostTests.java](../src/test/java/org/hlrcs/CollectedPostTests.java) | Kiểm thử | 11 | 0 | 0 | 0 | 4 |
| [F01892 src/test/java/org/hlrcs/CommunityAutoBacklogTests.java](../src/test/java/org/hlrcs/CommunityAutoBacklogTests.java) | Kiểm thử | 14 | 0 | 0 | 0 | 12 |
| [F01893 src/test/java/org/hlrcs/CommunityCommentReportAiTests.java](../src/test/java/org/hlrcs/CommunityCommentReportAiTests.java) | Kiểm thử | 18 | 0 | 0 | 0 | 4 |
| [F01894 src/test/java/org/hlrcs/CommunityCommentReportTests.java](../src/test/java/org/hlrcs/CommunityCommentReportTests.java) | Kiểm thử | 19 | 0 | 0 | 0 | 0 |
| [F01895 src/test/java/org/hlrcs/CommunityCommentTests.java](../src/test/java/org/hlrcs/CommunityCommentTests.java) | Kiểm thử | 14 | 0 | 0 | 0 | 0 |
| [F01896 src/test/java/org/hlrcs/CommunityContactValidationTests.java](../src/test/java/org/hlrcs/CommunityContactValidationTests.java) | Kiểm thử | 2 | 0 | 0 | 0 | 1 |
| [F01897 src/test/java/org/hlrcs/CommunityDeletionTests.java](../src/test/java/org/hlrcs/CommunityDeletionTests.java) | Kiểm thử | 8 | 0 | 0 | 0 | 2 |
| [F01898 src/test/java/org/hlrcs/CommunityImageTests.java](../src/test/java/org/hlrcs/CommunityImageTests.java) | Kiểm thử | 12 | 0 | 0 | 0 | 2 |
| [F01901 src/test/java/org/hlrcs/CommunityReportAiTests.java](../src/test/java/org/hlrcs/CommunityReportAiTests.java) | Kiểm thử | 15 | 0 | 0 | 0 | 4 |
| [F01902 src/test/java/org/hlrcs/CommunityReportTests.java](../src/test/java/org/hlrcs/CommunityReportTests.java) | Kiểm thử | 19 | 0 | 0 | 0 | 1 |
| [F01903 src/test/java/org/hlrcs/CommunityTests.java](../src/test/java/org/hlrcs/CommunityTests.java) | Kiểm thử | 24 | 0 | 0 | 0 | 6 |
| [F01904 src/test/java/org/hlrcs/CommunityVideoTests.java](../src/test/java/org/hlrcs/CommunityVideoTests.java) | Kiểm thử | 12 | 0 | 0 | 0 | 2 |
| [F01909 src/test/java/org/hlrcs/FacebookScraperClientTests.java](../src/test/java/org/hlrcs/FacebookScraperClientTests.java) | Kiểm thử | 2 | 0 | 0 | 0 | 2 |
| [F01942 src/test/java/org/hlrcs/configuration/PostStatusSchemaMigrationTests.java](../src/test/java/org/hlrcs/configuration/PostStatusSchemaMigrationTests.java) | Kiểm thử | 4 | 0 | 0 | 0 | 0 |
| [F01949 src/test/java/org/hlrcs/service/CommunityAutoModerationUnitTest.java](../src/test/java/org/hlrcs/service/CommunityAutoModerationUnitTest.java) | Kiểm thử | 2 | 0 | 0 | 0 | 6 |
| [F01950 src/test/java/org/hlrcs/service/CommunityBoundaryUnitTest.java](../src/test/java/org/hlrcs/service/CommunityBoundaryUnitTest.java) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F01951 src/test/java/org/hlrcs/service/CommunityCommentReportAiPolicyTest.java](../src/test/java/org/hlrcs/service/CommunityCommentReportAiPolicyTest.java) | Kiểm thử | 5 | 0 | 0 | 0 | 0 |
| [F01952 src/test/java/org/hlrcs/service/CommunityCommentServiceUnitTest.java](../src/test/java/org/hlrcs/service/CommunityCommentServiceUnitTest.java) | Kiểm thử | 2 | 0 | 0 | 0 | 4 |
| [F01953 src/test/java/org/hlrcs/service/CommunityControllerUnitTest.java](../src/test/java/org/hlrcs/service/CommunityControllerUnitTest.java) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F01954 src/test/java/org/hlrcs/service/CommunityCreatePostFormValidationTest.java](../src/test/java/org/hlrcs/service/CommunityCreatePostFormValidationTest.java) | Kiểm thử | 2 | 0 | 0 | 0 | 2 |
| [F01955 src/test/java/org/hlrcs/service/CommunityCurrentMethodsUnitTest.java](../src/test/java/org/hlrcs/service/CommunityCurrentMethodsUnitTest.java) | Kiểm thử | 1 | 0 | 0 | 0 | 0 |
| [F01956 src/test/java/org/hlrcs/service/CommunityFeatureFlowTest.java](../src/test/java/org/hlrcs/service/CommunityFeatureFlowTest.java) | Kiểm thử | 2 | 0 | 0 | 0 | 1 |
| [F01957 src/test/java/org/hlrcs/service/CommunityFeedServiceUnitTest.java](../src/test/java/org/hlrcs/service/CommunityFeedServiceUnitTest.java) | Kiểm thử | 3 | 0 | 0 | 0 | 2 |
| [F01958 src/test/java/org/hlrcs/service/CommunityFormattingUnitTest.java](../src/test/java/org/hlrcs/service/CommunityFormattingUnitTest.java) | Kiểm thử | 4 | 0 | 0 | 0 | 1 |
| [F01959 src/test/java/org/hlrcs/service/CommunityMediaUnitTest.java](../src/test/java/org/hlrcs/service/CommunityMediaUnitTest.java) | Kiểm thử | 4 | 0 | 0 | 0 | 4 |
| [F01961 src/test/java/org/hlrcs/service/CommunityPolicyUnitTest.java](../src/test/java/org/hlrcs/service/CommunityPolicyUnitTest.java) | Kiểm thử | 2 | 0 | 0 | 0 | 0 |
| [F01962 src/test/java/org/hlrcs/service/CommunityPostFormFieldTest.java](../src/test/java/org/hlrcs/service/CommunityPostFormFieldTest.java) | Kiểm thử | 3 | 0 | 0 | 0 | 4 |
| [F01964 src/test/java/org/hlrcs/service/CommunityReportAssistantMatrixTest.java](../src/test/java/org/hlrcs/service/CommunityReportAssistantMatrixTest.java) | Kiểm thử | 4 | 0 | 0 | 0 | 7 |
| [F01965 src/test/java/org/hlrcs/service/CommunityReportServiceUnitTest.java](../src/test/java/org/hlrcs/service/CommunityReportServiceUnitTest.java) | Kiểm thử | 2 | 0 | 0 | 0 | 3 |
| [F01966 src/test/java/org/hlrcs/service/CommunityScannerUnitTest.java](../src/test/java/org/hlrcs/service/CommunityScannerUnitTest.java) | Kiểm thử | 17 | 0 | 0 | 0 | 1 |
| [F01967 src/test/java/org/hlrcs/service/CommunityServiceMatrixExtraTest.java](../src/test/java/org/hlrcs/service/CommunityServiceMatrixExtraTest.java) | Kiểm thử | 2 | 0 | 0 | 0 | 1 |
| [F01968 src/test/java/org/hlrcs/service/CommunityServiceMatrixTest.java](../src/test/java/org/hlrcs/service/CommunityServiceMatrixTest.java) | Kiểm thử | 1 | 0 | 0 | 0 | 0 |
| [F01969 src/test/java/org/hlrcs/service/CommunityServiceUnitTest.java](../src/test/java/org/hlrcs/service/CommunityServiceUnitTest.java) | Kiểm thử | 2 | 0 | 0 | 0 | 2 |

## M09 · Bản đồ và địa chỉ

| ID và nguồn | Phạm vi | Hàm | UI | API Spring | Tham chiếu đến | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [F00050 frontend/scripts/check-google-location.cjs](../frontend/scripts/check-google-location.cjs) | Cấu hình và vận hành | 15 | 0 | 0 | 0 | 0 |
| [F00068 frontend/scripts/check-location-search-ai.cjs](../frontend/scripts/check-location-search-ai.cjs) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F00089 frontend/scripts/check-property-location.cjs](../frontend/scripts/check-property-location.cjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 0 |
| [F00133 frontend/scripts/check-vietmap-location.cjs](../frontend/scripts/check-vietmap-location.cjs) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F00134 frontend/scripts/check-vietmap.cjs](../frontend/scripts/check-vietmap.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00176 frontend/src/components/GoogleMapCanvas.jsx](../frontend/src/components/GoogleMapCanvas.jsx) | Web React | 16 | 3 | 0 | 2 | 4 |
| [F00212 frontend/src/components/PropertyLocationMap.jsx](../frontend/src/components/PropertyLocationMap.jsx) | Web React | 1 | 0 | 0 | 2 | 1 |
| [F00268 frontend/src/components/VerificationLocationMap.jsx](../frontend/src/components/VerificationLocationMap.jsx) | Web React | 1 | 0 | 0 | 1 | 2 |
| [F00269 frontend/src/components/VietMapLayer.jsx](../frontend/src/components/VietMapLayer.jsx) | Web React | 6 | 0 | 0 | 3 | 1 |
| [F00379 frontend/src/components/property-registration/PropertyLocationStep.jsx](../frontend/src/components/property-registration/PropertyLocationStep.jsx) | Web React | 1 | 2 | 0 | 1 | 4 |
| [F00393 frontend/src/components/search/SearchLocationFilter.jsx](../frontend/src/components/search/SearchLocationFilter.jsx) | Web React | 10 | 15 | 0 | 1 | 2 |
| [F00394 frontend/src/components/search/SearchMapWorkspace.jsx](../frontend/src/components/search/SearchMapWorkspace.jsx) | Web React | 49 | 44 | 0 | 1 | 9 |
| [F00510 frontend/src/pages/public/MapSearchPage.jsx](../frontend/src/pages/public/MapSearchPage.jsx) | Web React | 1 | 0 | 0 | 1 | 1 |
| [F00573 frontend/src/services/location-lookup.js](../frontend/src/services/location-lookup.js) | Web React | 3 | 0 | 0 | 2 | 1 |
| [F00575 frontend/src/services/map-location.js](../frontend/src/services/map-location.js) | Web React | 3 | 0 | 0 | 17 | 1 |
| [F00589 frontend/src/services/property-location.js](../frontend/src/services/property-location.js) | Web React | 4 | 0 | 0 | 5 | 3 |
| [F00593 frontend/src/services/public-location.js](../frontend/src/services/public-location.js) | Web React | 7 | 0 | 0 | 2 | 2 |
| [F00637 frontend/src/services/vietmap-location.js](../frontend/src/services/vietmap-location.js) | Web React | 6 | 0 | 0 | 2 | 2 |
| [F00728 frontend/src/styles/location-search.css](../frontend/src/styles/location-search.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00859 frontend/tests/location-lookup.test.js](../frontend/tests/location-lookup.test.js) | Kiểm thử | 3 | 0 | 0 | 0 | 1 |
| [F00861 frontend/tests/map-location.test.js](../frontend/tests/map-location.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00875 frontend/tests/property-location.test.js](../frontend/tests/property-location.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 2 |
| [F00925 frontend/tests/vietmap-location.test.js](../frontend/tests/vietmap-location.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 1 |
| [F01070 mobile/src/components/host/registration-location-map.native.tsx](../mobile/src/components/host/registration-location-map.native.tsx) | Mobile Expo | 4 | 7 | 0 | 0 | 3 |
| [F01071 mobile/src/components/host/registration-location-map.tsx](../mobile/src/components/host/registration-location-map.tsx) | Mobile Expo | 1 | 0 | 0 | 2 | 1 |
| [F01384 src/main/java/org/hlrcs/controller/PropertyLocationController.java](../src/main/java/org/hlrcs/controller/PropertyLocationController.java) | Backend Spring Boot | 4 | 0 | 4 | 0 | 2 |
| [F01813 src/main/java/org/hlrcs/service/PropertyLocationService.java](../src/main/java/org/hlrcs/service/PropertyLocationService.java) | Backend Spring Boot | 24 | 0 | 0 | 3 | 4 |
| [F01871 src/main/java/org/hlrcs/service/VietmapLocationService.java](../src/main/java/org/hlrcs/service/VietmapLocationService.java) | Backend Spring Boot | 17 | 0 | 0 | 12 | 1 |
| [F01980 src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java](../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java) | Kiểm thử | 12 | 0 | 0 | 0 | 1 |
| [F01996 src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java](../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java) | Kiểm thử | 8 | 0 | 0 | 0 | 0 |

## M10 · Thông báo và realtime

| ID và nguồn | Phạm vi | Hàm | UI | API Spring | Tham chiếu đến | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [F00060 frontend/scripts/check-host-notice-layout.cjs](../frontend/scripts/check-host-notice-layout.cjs) | Cấu hình và vận hành | 0 | 0 | 0 | 0 | 0 |
| [F00146 frontend/src/components/AvailabilityNotice.jsx](../frontend/src/components/AvailabilityNotice.jsx) | Web React | 1 | 0 | 0 | 10 | 2 |
| [F00153 frontend/src/components/CommunityNotificationBell.jsx](../frontend/src/components/CommunityNotificationBell.jsx) | Web React | 0 | 0 | 0 | 1 | 1 |
| [F00154 frontend/src/components/CommunityNotificationInbox.jsx](../frontend/src/components/CommunityNotificationInbox.jsx) | Web React | 5 | 12 | 0 | 2 | 4 |
| [F00174 frontend/src/components/FavoriteNotice.jsx](../frontend/src/components/FavoriteNotice.jsx) | Web React | 1 | 1 | 0 | 4 | 0 |
| [F00202 frontend/src/components/NotificationBell.jsx](../frontend/src/components/NotificationBell.jsx) | Web React | 9 | 15 | 0 | 3 | 7 |
| [F00219 frontend/src/components/ReverificationNotice.jsx](../frontend/src/components/ReverificationNotice.jsx) | Web React | 1 | 1 | 0 | 3 | 1 |
| [F00313 frontend/src/components/common/DemoNoticeBanner.jsx](../frontend/src/components/common/DemoNoticeBanner.jsx) | Web React | 1 | 0 | 0 | 1 | 0 |
| [F00404 frontend/src/components/subscription/SubscriptionInfoNotice.jsx](../frontend/src/components/subscription/SubscriptionInfoNotice.jsx) | Web React | 1 | 0 | 0 | 1 | 0 |
| [F00452 frontend/src/hooks/useRealtime.js](../frontend/src/hooks/useRealtime.js) | Web React | 1 | 0 | 0 | 9 | 1 |
| [F00483 frontend/src/pages/host/HostNotificationsPage.jsx](../frontend/src/pages/host/HostNotificationsPage.jsx) | Web React | 1 | 0 | 0 | 1 | 1 |
| [F00511 frontend/src/pages/public/NotificationsPage.jsx](../frontend/src/pages/public/NotificationsPage.jsx) | Web React | 15 | 29 | 0 | 2 | 17 |
| [F00558 frontend/src/services/community-notifications.js](../frontend/src/services/community-notifications.js) | Web React | 9 | 0 | 0 | 2 | 1 |
| [F00581 frontend/src/services/notices.js](../frontend/src/services/notices.js) | Web React | 6 | 0 | 0 | 4 | 1 |
| [F00582 frontend/src/services/notification-summary.js](../frontend/src/services/notification-summary.js) | Web React | 1 | 0 | 0 | 3 | 2 |
| [F00596 frontend/src/services/realtime-client.js](../frontend/src/services/realtime-client.js) | Web React | 14 | 0 | 0 | 2 | 0 |
| [F00597 frontend/src/services/realtime.js](../frontend/src/services/realtime.js) | Web React | 11 | 0 | 0 | 8 | 3 |
| [F00661 frontend/src/styles/community-notifications.css](../frontend/src/styles/community-notifications.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00692 frontend/src/styles/host-notifications.css](../frontend/src/styles/host-notifications.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00736 frontend/src/styles/notification-center.css](../frontend/src/styles/notification-center.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00737 frontend/src/styles/notifications.css](../frontend/src/styles/notifications.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00867 frontend/tests/notices.test.js](../frontend/tests/notices.test.js) | Kiểm thử | 3 | 0 | 0 | 0 | 1 |
| [F00868 frontend/tests/notification-summary.test.js](../frontend/tests/notification-summary.test.js) | Kiểm thử | 3 | 0 | 0 | 0 | 1 |
| [F00882 frontend/tests/realtime-client.test.js](../frontend/tests/realtime-client.test.js) | Kiểm thử | 11 | 0 | 0 | 0 | 1 |
| [F00973 mobile/src/app/host/notifications.tsx](../mobile/src/app/host/notifications.tsx) | Mobile Expo | 1 | 4 | 0 | 0 | 4 |
| [F01134 mobile/src/hooks/use-realtime-resource.ts](../mobile/src/hooks/use-realtime-resource.ts) | Mobile Expo | 1 | 0 | 0 | 16 | 1 |
| [F01179 mobile/src/services/push-notifications.ts](../mobile/src/services/push-notifications.ts) | Mobile Expo | 6 | 0 | 0 | 1 | 1 |
| [F01180 mobile/src/services/realtime-signals.ts](../mobile/src/services/realtime-signals.ts) | Mobile Expo | 4 | 0 | 0 | 2 | 0 |
| [F01226 mobile/tests/realtime.test.ts](../mobile/tests/realtime.test.ts) | Kiểm thử | 9 | 0 | 0 | 0 | 0 |
| [F01246 scripts/performance/RealtimeQueryProbe.java](../scripts/performance/RealtimeQueryProbe.java) | Cấu hình và vận hành | 3 | 0 | 0 | 0 | 0 |
| [F01247 scripts/performance/realtime-inventory.mjs](../scripts/performance/realtime-inventory.mjs) | Cấu hình và vận hành | 2 | 0 | 0 | 0 | 1 |
| [F01308 sql/migrations/20261210_realtime_outbox.sql](../sql/migrations/20261210_realtime_outbox.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01355 src/main/java/org/hlrcs/controller/CommunityNotificationController.java](../src/main/java/org/hlrcs/controller/CommunityNotificationController.java) | Backend Spring Boot | 6 | 0 | 6 | 0 | 2 |
| [F01356 src/main/java/org/hlrcs/controller/CommunityRealtimeController.java](../src/main/java/org/hlrcs/controller/CommunityRealtimeController.java) | Backend Spring Boot | 1 | 0 | 1 | 0 | 4 |
| [F01380 src/main/java/org/hlrcs/controller/NoticeController.java](../src/main/java/org/hlrcs/controller/NoticeController.java) | Backend Spring Boot | 6 | 0 | 6 | 0 | 2 |
| [F01389 src/main/java/org/hlrcs/controller/PushTokenController.java](../src/main/java/org/hlrcs/controller/PushTokenController.java) | Backend Spring Boot | 2 | 0 | 2 | 0 | 3 |
| [F01390 src/main/java/org/hlrcs/controller/RealtimeController.java](../src/main/java/org/hlrcs/controller/RealtimeController.java) | Backend Spring Boot | 3 | 0 | 3 | 5 | 4 |
| [F01506 src/main/java/org/hlrcs/entity/CommunityNotification.java](../src/main/java/org/hlrcs/entity/CommunityNotification.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01549 src/main/java/org/hlrcs/entity/RealtimeDeadline.java](../src/main/java/org/hlrcs/entity/RealtimeDeadline.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01550 src/main/java/org/hlrcs/entity/RealtimeEventLog.java](../src/main/java/org/hlrcs/entity/RealtimeEventLog.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01551 src/main/java/org/hlrcs/entity/RealtimeScope.java](../src/main/java/org/hlrcs/entity/RealtimeScope.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01559 src/main/java/org/hlrcs/entity/RoomBillNotificationLog.java](../src/main/java/org/hlrcs/entity/RoomBillNotificationLog.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01587 src/main/java/org/hlrcs/entity/UserNotice.java](../src/main/java/org/hlrcs/entity/UserNotice.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01588 src/main/java/org/hlrcs/entity/UserPushToken.java](../src/main/java/org/hlrcs/entity/UserPushToken.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01631 src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java](../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java) | Backend Spring Boot | 7 | 0 | 0 | 2 | 1 |
| [F01653 src/main/java/org/hlrcs/repository/NoticeReadRepository.java](../src/main/java/org/hlrcs/repository/NoticeReadRepository.java) | Backend Spring Boot | 2 | 0 | 0 | 1 | 1 |
| [F01673 src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java](../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java) | Backend Spring Boot | 6 | 0 | 0 | 2 | 1 |
| [F01674 src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java](../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java) | Backend Spring Boot | 10 | 0 | 0 | 3 | 1 |
| [F01675 src/main/java/org/hlrcs/repository/RealtimeScopeRepository.java](../src/main/java/org/hlrcs/repository/RealtimeScopeRepository.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 1 |
| [F01681 src/main/java/org/hlrcs/repository/RoomBillNotificationLogRepository.java](../src/main/java/org/hlrcs/repository/RoomBillNotificationLogRepository.java) | Backend Spring Boot | 2 | 0 | 0 | 2 | 1 |
| [F01705 src/main/java/org/hlrcs/repository/UserNoticeRepository.java](../src/main/java/org/hlrcs/repository/UserNoticeRepository.java) | Backend Spring Boot | 3 | 0 | 0 | 4 | 1 |
| [F01706 src/main/java/org/hlrcs/repository/UserPushTokenRepository.java](../src/main/java/org/hlrcs/repository/UserPushTokenRepository.java) | Backend Spring Boot | 3 | 0 | 0 | 1 | 1 |
| [F01732 src/main/java/org/hlrcs/service/BillingNotificationService.java](../src/main/java/org/hlrcs/service/BillingNotificationService.java) | Backend Spring Boot | 35 | 0 | 0 | 6 | 34 |
| [F01744 src/main/java/org/hlrcs/service/CommunityNotificationEvent.java](../src/main/java/org/hlrcs/service/CommunityNotificationEvent.java) | Backend Spring Boot | 6 | 0 | 0 | 1 | 3 |
| [F01745 src/main/java/org/hlrcs/service/CommunityNotificationService.java](../src/main/java/org/hlrcs/service/CommunityNotificationService.java) | Backend Spring Boot | 9 | 0 | 0 | 1 | 4 |
| [F01747 src/main/java/org/hlrcs/service/CommunityRealtimeEvent.java](../src/main/java/org/hlrcs/service/CommunityRealtimeEvent.java) | Backend Spring Boot | 5 | 0 | 0 | 1 | 3 |
| [F01748 src/main/java/org/hlrcs/service/CommunityRealtimeService.java](../src/main/java/org/hlrcs/service/CommunityRealtimeService.java) | Backend Spring Boot | 11 | 0 | 0 | 2 | 3 |
| [F01762 src/main/java/org/hlrcs/service/DepositEmailNotifications.java](../src/main/java/org/hlrcs/service/DepositEmailNotifications.java) | Backend Spring Boot | 10 | 0 | 0 | 1 | 7 |
| [F01796 src/main/java/org/hlrcs/service/NoticeService.java](../src/main/java/org/hlrcs/service/NoticeService.java) | Backend Spring Boot | 10 | 0 | 0 | 13 | 6 |
| [F01822 src/main/java/org/hlrcs/service/PushNotificationService.java](../src/main/java/org/hlrcs/service/PushNotificationService.java) | Backend Spring Boot | 7 | 0 | 0 | 3 | 4 |
| [F01823 src/main/java/org/hlrcs/service/RealtimeDeadlines.java](../src/main/java/org/hlrcs/service/RealtimeDeadlines.java) | Backend Spring Boot | 8 | 0 | 0 | 2 | 7 |
| [F01824 src/main/java/org/hlrcs/service/RealtimeDispatcher.java](../src/main/java/org/hlrcs/service/RealtimeDispatcher.java) | Backend Spring Boot | 9 | 0 | 0 | 1 | 4 |
| [F01825 src/main/java/org/hlrcs/service/RealtimeFlags.java](../src/main/java/org/hlrcs/service/RealtimeFlags.java) | Backend Spring Boot | 2 | 0 | 0 | 3 | 0 |
| [F01826 src/main/java/org/hlrcs/service/RealtimeGateway.java](../src/main/java/org/hlrcs/service/RealtimeGateway.java) | Backend Spring Boot | 20 | 0 | 0 | 2 | 6 |
| [F01827 src/main/java/org/hlrcs/service/RealtimeLegacyBridge.java](../src/main/java/org/hlrcs/service/RealtimeLegacyBridge.java) | Backend Spring Boot | 3 | 0 | 0 | 0 | 3 |
| [F01828 src/main/java/org/hlrcs/service/RealtimeOutbox.java](../src/main/java/org/hlrcs/service/RealtimeOutbox.java) | Backend Spring Boot | 7 | 0 | 0 | 24 | 3 |
| [F01839 src/main/java/org/hlrcs/service/RoomRealtime.java](../src/main/java/org/hlrcs/service/RoomRealtime.java) | Backend Spring Boot | 5 | 0 | 0 | 6 | 6 |
| [F01857 src/main/java/org/hlrcs/service/ServiceRealtime.java](../src/main/java/org/hlrcs/service/ServiceRealtime.java) | Backend Spring Boot | 6 | 0 | 0 | 5 | 2 |
| [F01869 src/main/java/org/hlrcs/service/VerificationRealtime.java](../src/main/java/org/hlrcs/service/VerificationRealtime.java) | Backend Spring Boot | 1 | 0 | 0 | 2 | 2 |
| [F01899 src/test/java/org/hlrcs/CommunityNotificationTests.java](../src/test/java/org/hlrcs/CommunityNotificationTests.java) | Kiểm thử | 10 | 0 | 0 | 0 | 2 |
| [F01900 src/test/java/org/hlrcs/CommunityRealtimeTests.java](../src/test/java/org/hlrcs/CommunityRealtimeTests.java) | Kiểm thử | 9 | 0 | 0 | 0 | 2 |
| [F01920 src/test/java/org/hlrcs/NoticeTests.java](../src/test/java/org/hlrcs/NoticeTests.java) | Kiểm thử | 7 | 0 | 0 | 0 | 1 |
| [F01927 src/test/java/org/hlrcs/RealtimeDeliveryTests.java](../src/test/java/org/hlrcs/RealtimeDeliveryTests.java) | Kiểm thử | 23 | 0 | 0 | 6 | 3 |
| [F01960 src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java](../src/test/java/org/hlrcs/service/CommunityNotificationMatrixTest.java) | Kiểm thử | 2 | 0 | 0 | 0 | 2 |
| [F01963 src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java](../src/test/java/org/hlrcs/service/CommunityRealtimeMatrixTest.java) | Kiểm thử | 4 | 0 | 0 | 0 | 3 |
| [F01977 src/test/java/org/hlrcs/service/MessagingRealtimePrivacyTest.java](../src/test/java/org/hlrcs/service/MessagingRealtimePrivacyTest.java) | Kiểm thử | 2 | 0 | 0 | 0 | 3 |
| [F01983 src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java](../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java) | Kiểm thử | 10 | 0 | 0 | 0 | 4 |
| [F01984 src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java](../src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java) | Kiểm thử | 3 | 0 | 0 | 0 | 1 |

## M11 · Xem phòng và lịch hẹn

| ID và nguồn | Phạm vi | Hàm | UI | API Spring | Tham chiếu đến | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [F00067 frontend/scripts/check-host-viewings.cjs](../frontend/scripts/check-host-viewings.cjs) | Cấu hình và vận hành | 1 | 0 | 0 | 0 | 0 |
| [F00208 frontend/src/components/ProfileUpcomingViewings.jsx](../frontend/src/components/ProfileUpcomingViewings.jsx) | Web React | 1 | 4 | 0 | 1 | 3 |
| [F00270 frontend/src/components/ViewingOffer.jsx](../frontend/src/components/ViewingOffer.jsx) | Web React | 2 | 2 | 0 | 2 | 2 |
| [F00271 frontend/src/components/ViewingUI.jsx](../frontend/src/components/ViewingUI.jsx) | Web React | 8 | 7 | 0 | 6 | 7 |
| [F00325 frontend/src/components/detail/ViewingRequestForm.jsx](../frontend/src/components/detail/ViewingRequestForm.jsx) | Web React | 2 | 5 | 0 | 3 | 5 |
| [F00386 frontend/src/components/public-deposit/DepositBookingDialog.jsx](../frontend/src/components/public-deposit/DepositBookingDialog.jsx) | Web React | 2 | 7 | 0 | 1 | 4 |
| [F00454 frontend/src/hooks/useUpcomingViewings.js](../frontend/src/hooks/useUpcomingViewings.js) | Web React | 2 | 0 | 0 | 1 | 5 |
| [F00455 frontend/src/hooks/useViewingUpdates.js](../frontend/src/hooks/useViewingUpdates.js) | Web React | 1 | 0 | 0 | 7 | 1 |
| [F00493 frontend/src/pages/host/HostViewingRequestsPage.jsx](../frontend/src/pages/host/HostViewingRequestsPage.jsx) | Web React | 19 | 44 | 0 | 1 | 12 |
| [F00501 frontend/src/pages/public/BookingsPage.jsx](../frontend/src/pages/public/BookingsPage.jsx) | Web React | 11 | 26 | 0 | 1 | 16 |
| [F00577 frontend/src/services/member-bookings.js](../frontend/src/services/member-bookings.js) | Web React | 1 | 0 | 0 | 2 | 2 |
| [F00587 frontend/src/services/profile-viewings.js](../frontend/src/services/profile-viewings.js) | Web React | 4 | 0 | 0 | 2 | 1 |
| [F00638 frontend/src/services/viewings.js](../frontend/src/services/viewings.js) | Web React | 27 | 0 | 0 | 17 | 1 |
| [F00653 frontend/src/styles/bookings-page.css](../frontend/src/styles/bookings-page.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00654 frontend/src/styles/bookings.css](../frontend/src/styles/bookings.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00720 frontend/src/styles/host-viewing-requests.css](../frontend/src/styles/host-viewing-requests.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00721 frontend/src/styles/host-viewings-page.css](../frontend/src/styles/host-viewings-page.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00741 frontend/src/styles/profile-appointments.css](../frontend/src/styles/profile-appointments.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00814 frontend/src/styles/viewing-flow.css](../frontend/src/styles/viewing-flow.css) | Web React | 0 | 0 | 0 | 2 | 0 |
| [F00826 frontend/tests/bookings-list.test.js](../frontend/tests/bookings-list.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 1 |
| [F00863 frontend/tests/member-bookings.test.js](../frontend/tests/member-bookings.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 3 |
| [F00872 frontend/tests/profile-viewings.test.js](../frontend/tests/profile-viewings.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 2 |
| [F00926 frontend/tests/viewing-offers.test.js](../frontend/tests/viewing-offers.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 1 |
| [F00955 mobile/src/app/(main)/host/viewings.tsx](../mobile/src/app/%28main%29/host/viewings.tsx) | Mobile Expo | 0 | 0 | 0 | 0 | 1 |
| [F00985 mobile/src/app/host/viewing.tsx](../mobile/src/app/host/viewing.tsx) | Mobile Expo | 11 | 15 | 0 | 0 | 9 |
| [F00995 mobile/src/app/viewings/&#91;bookingId&#93;.tsx](../mobile/src/app/viewings/%5BbookingId%5D.tsx) | Mobile Expo | 9 | 14 | 0 | 0 | 9 |
| [F00996 mobile/src/app/viewings/book.tsx](../mobile/src/app/viewings/book.tsx) | Mobile Expo | 13 | 17 | 0 | 0 | 9 |
| [F00997 mobile/src/app/viewings/index.tsx](../mobile/src/app/viewings/index.tsx) | Mobile Expo | 5 | 17 | 0 | 0 | 8 |
| [F01049 mobile/src/components/host/host-appointment-calendar.tsx](../mobile/src/components/host/host-appointment-calendar.tsx) | Mobile Expo | 12 | 10 | 0 | 1 | 4 |
| [F01052 mobile/src/components/host/host-viewing-card.tsx](../mobile/src/components/host/host-viewing-card.tsx) | Mobile Expo | 4 | 4 | 0 | 1 | 5 |
| [F01053 mobile/src/components/host/host-viewing-sheets.tsx](../mobile/src/components/host/host-viewing-sheets.tsx) | Mobile Expo | 16 | 43 | 0 | 2 | 5 |
| [F01089 mobile/src/components/host/viewings-screen.tsx](../mobile/src/components/host/viewings-screen.tsx) | Mobile Expo | 27 | 40 | 0 | 2 | 12 |
| [F01092 mobile/src/components/listings/viewing-sheet.tsx](../mobile/src/components/listings/viewing-sheet.tsx) | Mobile Expo | 2 | 8 | 0 | 0 | 5 |
| [F01114 mobile/src/components/viewings/appointment-status-timeline.tsx](../mobile/src/components/viewings/appointment-status-timeline.tsx) | Mobile Expo | 2 | 0 | 0 | 1 | 2 |
| [F01115 mobile/src/components/viewings/booking-date-time-picker.tsx](../mobile/src/components/viewings/booking-date-time-picker.tsx) | Mobile Expo | 11 | 10 | 0 | 2 | 4 |
| [F01116 mobile/src/components/viewings/booking-sheets.tsx](../mobile/src/components/viewings/booking-sheets.tsx) | Mobile Expo | 6 | 20 | 0 | 2 | 6 |
| [F01117 mobile/src/components/viewings/viewing-appointment-card.tsx](../mobile/src/components/viewings/viewing-appointment-card.tsx) | Mobile Expo | 1 | 2 | 0 | 1 | 4 |
| [F01137 mobile/src/hooks/use-viewing-appointments.ts](../mobile/src/hooks/use-viewing-appointments.ts) | Mobile Expo | 5 | 0 | 0 | 1 | 3 |
| [F01166 mobile/src/services/host-viewings.ts](../mobile/src/services/host-viewings.ts) | Mobile Expo | 38 | 0 | 0 | 5 | 2 |
| [F01211 mobile/src/services/viewing-appointments.ts](../mobile/src/services/viewing-appointments.ts) | Mobile Expo | 29 | 0 | 0 | 9 | 2 |
| [F01219 mobile/tests/host-viewings.test.ts](../mobile/tests/host-viewings.test.ts) | Kiểm thử | 8 | 0 | 0 | 0 | 0 |
| [F01239 mobile/tests/viewing-appointments.test.ts](../mobile/tests/viewing-appointments.test.ts) | Kiểm thử | 6 | 0 | 0 | 0 | 0 |
| [F01269 sql/migrations/20261108_viewing_cancellation_event.sql](../sql/migrations/20261108_viewing_cancellation_event.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01298 sql/migrations/20261129_viewing_availability_offers.sql](../sql/migrations/20261129_viewing_availability_offers.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01342 src/main/java/org/hlrcs/configuration/ViewingOfferSchema.java](../src/main/java/org/hlrcs/configuration/ViewingOfferSchema.java) | Backend Spring Boot | 1 | 0 | 0 | 0 | 1 |
| [F01375 src/main/java/org/hlrcs/controller/HostViewingController.java](../src/main/java/org/hlrcs/controller/HostViewingController.java) | Backend Spring Boot | 6 | 0 | 6 | 0 | 7 |
| [F01406 src/main/java/org/hlrcs/controller/ViewingController.java](../src/main/java/org/hlrcs/controller/ViewingController.java) | Backend Spring Boot | 10 | 0 | 10 | 0 | 6 |
| [F01476 src/main/java/org/hlrcs/dto/request/ViewingRequests.java](../src/main/java/org/hlrcs/dto/request/ViewingRequests.java) | Backend Spring Boot | 1 | 0 | 0 | 3 | 1 |
| [F01490 src/main/java/org/hlrcs/dto/response/HostViewingsResponse.java](../src/main/java/org/hlrcs/dto/response/HostViewingsResponse.java) | Backend Spring Boot | 0 | 0 | 0 | 4 | 0 |
| [F01494 src/main/java/org/hlrcs/dto/response/ViewingResponses.java](../src/main/java/org/hlrcs/dto/response/ViewingResponses.java) | Backend Spring Boot | 3 | 0 | 0 | 3 | 3 |
| [F01499 src/main/java/org/hlrcs/entity/Booking.java](../src/main/java/org/hlrcs/entity/Booking.java) | Backend Spring Boot | 1 | 0 | 0 | 3 | 1 |
| [F01590 src/main/java/org/hlrcs/entity/ViewingNotification.java](../src/main/java/org/hlrcs/entity/ViewingNotification.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01591 src/main/java/org/hlrcs/entity/ViewingSmsReminder.java](../src/main/java/org/hlrcs/entity/ViewingSmsReminder.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01593 src/main/java/org/hlrcs/entity/enums/BookingStatus.java](../src/main/java/org/hlrcs/entity/enums/BookingStatus.java) | Backend Spring Boot | 0 | 0 | 0 | 8 | 0 |
| [F01624 src/main/java/org/hlrcs/repository/BookingRepository.java](../src/main/java/org/hlrcs/repository/BookingRepository.java) | Backend Spring Boot | 21 | 0 | 0 | 5 | 2 |
| [F01709 src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java](../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java) | Backend Spring Boot | 6 | 0 | 0 | 2 | 1 |
| [F01710 src/main/java/org/hlrcs/repository/ViewingSmsReminderRepository.java](../src/main/java/org/hlrcs/repository/ViewingSmsReminderRepository.java) | Backend Spring Boot | 2 | 0 | 0 | 1 | 1 |
| [F01783 src/main/java/org/hlrcs/service/HostViewingService.java](../src/main/java/org/hlrcs/service/HostViewingService.java) | Backend Spring Boot | 3 | 0 | 0 | 1 | 10 |
| [F01872 src/main/java/org/hlrcs/service/ViewingService.java](../src/main/java/org/hlrcs/service/ViewingService.java) | Backend Spring Boot | 27 | 0 | 0 | 3 | 21 |
| [F01873 src/main/java/org/hlrcs/service/ViewingSmsReminders.java](../src/main/java/org/hlrcs/service/ViewingSmsReminders.java) | Backend Spring Boot | 6 | 0 | 0 | 1 | 4 |
| [F01874 src/main/java/org/hlrcs/service/ViewingUpdates.java](../src/main/java/org/hlrcs/service/ViewingUpdates.java) | Backend Spring Boot | 5 | 0 | 0 | 1 | 0 |
| [F01941 src/test/java/org/hlrcs/ViewingFlowTests.java](../src/test/java/org/hlrcs/ViewingFlowTests.java) | Kiểm thử | 33 | 0 | 0 | 0 | 3 |

## M12 · Dịch vụ và xét duyệt

| ID và nguồn | Phạm vi | Hàm | UI | API Spring | Tham chiếu đến | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [F00241 frontend/src/components/ServiceAreaSelect.jsx](../frontend/src/components/ServiceAreaSelect.jsx) | Web React | 2 | 5 | 0 | 1 | 2 |
| [F00243 frontend/src/components/ServiceComplaints.jsx](../frontend/src/components/ServiceComplaints.jsx) | Web React | 7 | 21 | 0 | 3 | 9 |
| [F00246 frontend/src/components/ServiceFeedbackMedia.jsx](../frontend/src/components/ServiceFeedbackMedia.jsx) | Web React | 3 | 4 | 0 | 2 | 3 |
| [F00250 frontend/src/components/ServiceManagement.jsx](../frontend/src/components/ServiceManagement.jsx) | Web React | 4 | 13 | 0 | 1 | 9 |
| [F00254 frontend/src/components/ServiceRatingUpload.jsx](../frontend/src/components/ServiceRatingUpload.jsx) | Web React | 2 | 5 | 0 | 1 | 2 |
| [F00255 frontend/src/components/ServiceRatings.jsx](../frontend/src/components/ServiceRatings.jsx) | Web React | 9 | 19 | 0 | 1 | 9 |
| [F00256 frontend/src/components/ServiceRegistrationModal.jsx](../frontend/src/components/ServiceRegistrationModal.jsx) | Web React | 11 | 24 | 0 | 3 | 20 |
| [F00257 frontend/src/components/ServiceRequestModal.jsx](../frontend/src/components/ServiceRequestModal.jsx) | Web React | 2 | 7 | 0 | 1 | 3 |
| [F00258 frontend/src/components/ServiceRequests.jsx](../frontend/src/components/ServiceRequests.jsx) | Web React | 10 | 27 | 0 | 2 | 10 |
| [F00398 frontend/src/components/services/ServiceDetailView.jsx](../frontend/src/components/services/ServiceDetailView.jsx) | Web React | 4 | 10 | 0 | 1 | 7 |
| [F00515 frontend/src/pages/public/ServiceDetailPage.jsx](../frontend/src/pages/public/ServiceDetailPage.jsx) | Web React | 1 | 0 | 0 | 1 | 1 |
| [F00516 frontend/src/pages/public/ServicesPage.jsx](../frontend/src/pages/public/ServicesPage.jsx) | Web React | 1 | 0 | 0 | 1 | 1 |
| [F00533 frontend/src/pages/staff/StaffServiceComplaintsPage.jsx](../frontend/src/pages/staff/StaffServiceComplaintsPage.jsx) | Web React | 2 | 4 | 0 | 1 | 3 |
| [F01388 src/main/java/org/hlrcs/controller/PublicServiceController.java](../src/main/java/org/hlrcs/controller/PublicServiceController.java) | Backend Spring Boot | 7 | 0 | 4 | 0 | 5 |
| [F01397 src/main/java/org/hlrcs/controller/ServiceComplaintController.java](../src/main/java/org/hlrcs/controller/ServiceComplaintController.java) | Backend Spring Boot | 9 | 0 | 9 | 0 | 2 |
| [F01398 src/main/java/org/hlrcs/controller/ServiceRatingController.java](../src/main/java/org/hlrcs/controller/ServiceRatingController.java) | Backend Spring Boot | 5 | 0 | 4 | 0 | 3 |
| [F01399 src/main/java/org/hlrcs/controller/ServiceRegistrationController.java](../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java) | Backend Spring Boot | 11 | 0 | 11 | 0 | 5 |
| [F01400 src/main/java/org/hlrcs/controller/ServiceRequestController.java](../src/main/java/org/hlrcs/controller/ServiceRequestController.java) | Backend Spring Boot | 5 | 0 | 5 | 0 | 3 |
| [F01401 src/main/java/org/hlrcs/controller/ServiceReviewController.java](../src/main/java/org/hlrcs/controller/ServiceReviewController.java) | Backend Spring Boot | 5 | 0 | 5 | 0 | 3 |
| [F01471 src/main/java/org/hlrcs/dto/request/ServiceRegistrationRequest.java](../src/main/java/org/hlrcs/dto/request/ServiceRegistrationRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 4 | 0 |
| [F01472 src/main/java/org/hlrcs/dto/request/ServiceRequestInput.java](../src/main/java/org/hlrcs/dto/request/ServiceRequestInput.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01576 src/main/java/org/hlrcs/entity/ServiceComplaint.java](../src/main/java/org/hlrcs/entity/ServiceComplaint.java) | Backend Spring Boot | 3 | 0 | 0 | 3 | 0 |
| [F01577 src/main/java/org/hlrcs/entity/ServiceComplaintEvent.java](../src/main/java/org/hlrcs/entity/ServiceComplaintEvent.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01580 src/main/java/org/hlrcs/entity/ServiceRating.java](../src/main/java/org/hlrcs/entity/ServiceRating.java) | Backend Spring Boot | 0 | 0 | 0 | 3 | 0 |
| [F01581 src/main/java/org/hlrcs/entity/ServiceRegistration.java](../src/main/java/org/hlrcs/entity/ServiceRegistration.java) | Backend Spring Boot | 2 | 0 | 0 | 5 | 1 |
| [F01582 src/main/java/org/hlrcs/entity/ServiceRequest.java](../src/main/java/org/hlrcs/entity/ServiceRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01696 src/main/java/org/hlrcs/repository/ServiceComplaintEventRepository.java](../src/main/java/org/hlrcs/repository/ServiceComplaintEventRepository.java) | Backend Spring Boot | 1 | 0 | 0 | 2 | 1 |
| [F01697 src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java](../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java) | Backend Spring Boot | 5 | 0 | 0 | 3 | 1 |
| [F01699 src/main/java/org/hlrcs/repository/ServiceRatingRepository.java](../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java) | Backend Spring Boot | 5 | 0 | 0 | 2 | 1 |
| [F01700 src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java](../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java) | Backend Spring Boot | 7 | 0 | 0 | 7 | 2 |
| [F01702 src/main/java/org/hlrcs/repository/ServiceRequestRepository.java](../src/main/java/org/hlrcs/repository/ServiceRequestRepository.java) | Backend Spring Boot | 3 | 0 | 0 | 1 | 1 |
| [F01851 src/main/java/org/hlrcs/service/ServiceAreaPolicy.java](../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java) | Backend Spring Boot | 5 | 0 | 0 | 0 | 1 |
| [F01852 src/main/java/org/hlrcs/service/ServiceComplaintService.java](../src/main/java/org/hlrcs/service/ServiceComplaintService.java) | Backend Spring Boot | 16 | 0 | 0 | 3 | 8 |
| [F01853 src/main/java/org/hlrcs/service/ServiceFeedbackImages.java](../src/main/java/org/hlrcs/service/ServiceFeedbackImages.java) | Backend Spring Boot | 3 | 0 | 0 | 0 | 2 |
| [F01856 src/main/java/org/hlrcs/service/ServiceRatingService.java](../src/main/java/org/hlrcs/service/ServiceRatingService.java) | Backend Spring Boot | 7 | 0 | 0 | 2 | 8 |
| [F01858 src/main/java/org/hlrcs/service/ServiceRegistrationService.java](../src/main/java/org/hlrcs/service/ServiceRegistrationService.java) | Backend Spring Boot | 19 | 0 | 0 | 17 | 14 |
| [F01859 src/main/java/org/hlrcs/service/ServiceRequestService.java](../src/main/java/org/hlrcs/service/ServiceRequestService.java) | Backend Spring Boot | 7 | 0 | 0 | 1 | 9 |
| [F01860 src/main/java/org/hlrcs/service/ServiceReviewService.java](../src/main/java/org/hlrcs/service/ServiceReviewService.java) | Backend Spring Boot | 10 | 0 | 0 | 3 | 12 |
| [F01935 src/test/java/org/hlrcs/ServiceComplaintCompatibilityTests.java](../src/test/java/org/hlrcs/ServiceComplaintCompatibilityTests.java) | Kiểm thử | 2 | 0 | 0 | 0 | 1 |
| [F01936 src/test/java/org/hlrcs/ServiceRegistrationTests.java](../src/test/java/org/hlrcs/ServiceRegistrationTests.java) | Kiểm thử | 59 | 0 | 0 | 0 | 7 |
| [F01986 src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java](../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java) | Kiểm thử | 11 | 0 | 0 | 0 | 16 |
| [F01989 src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java](../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java) | Kiểm thử | 9 | 0 | 0 | 0 | 3 |
| [F01990 src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java](../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java) | Kiểm thử | 6 | 0 | 0 | 0 | 3 |
| [F01991 src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java](../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java) | Kiểm thử | 9 | 0 | 0 | 0 | 20 |

## M13 · Nhắn tin, sự cố và hỗ trợ

| ID và nguồn | Phạm vi | Hàm | UI | API Spring | Tham chiếu đến | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [F00342 frontend/src/components/messaging/AnnouncementModal.jsx](../frontend/src/components/messaging/AnnouncementModal.jsx) | Web React | 4 | 12 | 0 | 1 | 1 |
| [F00343 frontend/src/components/messaging/ContractGroupStatusCard.jsx](../frontend/src/components/messaging/ContractGroupStatusCard.jsx) | Web React | 3 | 3 | 0 | 2 | 1 |
| [F00344 frontend/src/components/messaging/ConversationInfoPanel.jsx](../frontend/src/components/messaging/ConversationInfoPanel.jsx) | Web React | 4 | 9 | 0 | 0 | 1 |
| [F00345 frontend/src/components/messaging/ConversationList.jsx](../frontend/src/components/messaging/ConversationList.jsx) | Web React | 3 | 6 | 0 | 0 | 2 |
| [F00346 frontend/src/components/messaging/GroupChatThread.jsx](../frontend/src/components/messaging/GroupChatThread.jsx) | Web React | 7 | 32 | 0 | 2 | 4 |
| [F00347 frontend/src/components/messaging/HostIncidentsPanel.jsx](../frontend/src/components/messaging/HostIncidentsPanel.jsx) | Web React | 2 | 9 | 0 | 1 | 1 |
| [F00348 frontend/src/components/messaging/IncidentDetailDrawer.jsx](../frontend/src/components/messaging/IncidentDetailDrawer.jsx) | Web React | 5 | 15 | 0 | 2 | 2 |
| [F00349 frontend/src/components/messaging/IncidentReportMessageCard.jsx](../frontend/src/components/messaging/IncidentReportMessageCard.jsx) | Web React | 3 | 2 | 0 | 2 | 1 |
| [F00350 frontend/src/components/messaging/IncidentReportModal.jsx](../frontend/src/components/messaging/IncidentReportModal.jsx) | Web React | 4 | 13 | 0 | 1 | 2 |
| [F00351 frontend/src/components/messaging/MessageAttachment.jsx](../frontend/src/components/messaging/MessageAttachment.jsx) | Web React | 2 | 5 | 0 | 1 | 2 |
| [F00352 frontend/src/components/messaging/MessageThread.jsx](../frontend/src/components/messaging/MessageThread.jsx) | Web React | 8 | 31 | 0 | 3 | 6 |
| [F00353 frontend/src/components/messaging/MessagingDock.jsx](../frontend/src/components/messaging/MessagingDock.jsx) | Web React | 1 | 4 | 0 | 1 | 2 |
| [F00373 frontend/src/components/property-application/ApplicationSupportCard.jsx](../frontend/src/components/property-application/ApplicationSupportCard.jsx) | Web React | 1 | 1 | 0 | 1 | 1 |
| [F00411 frontend/src/components/support/CreateSupportTicketModal.jsx](../frontend/src/components/support/CreateSupportTicketModal.jsx) | Web React | 3 | 7 | 0 | 1 | 2 |
| [F00412 frontend/src/components/support/StaffTicketDrawer.jsx](../frontend/src/components/support/StaffTicketDrawer.jsx) | Web React | 8 | 13 | 0 | 1 | 2 |
| [F00413 frontend/src/components/support/TicketDetailDrawer.jsx](../frontend/src/components/support/TicketDetailDrawer.jsx) | Web React | 9 | 6 | 0 | 1 | 1 |
| [F00414 frontend/src/components/support/support-helpers.js](../frontend/src/components/support/support-helpers.js) | Web React | 13 | 0 | 0 | 7 | 0 |
| [F00443 frontend/src/context/MessagingContext.jsx](../frontend/src/context/MessagingContext.jsx) | Web React | 14 | 0 | 0 | 1 | 6 |
| [F00444 frontend/src/context/messagingState.js](../frontend/src/context/messagingState.js) | Web React | 1 | 0 | 0 | 7 | 0 |
| [F00469 frontend/src/pages/MessagesPage.jsx](../frontend/src/pages/MessagesPage.jsx) | Web React | 8 | 31 | 0 | 1 | 11 |
| [F00492 frontend/src/pages/host/HostSupportPage.jsx](../frontend/src/pages/host/HostSupportPage.jsx) | Web React | 11 | 21 | 0 | 1 | 9 |
| [F00497 frontend/src/pages/host/messages/HostMessagesPage.jsx](../frontend/src/pages/host/messages/HostMessagesPage.jsx) | Web React | 15 | 27 | 0 | 1 | 10 |
| [F00498 frontend/src/pages/host/messages/components/HostConversationInfo.jsx](../frontend/src/pages/host/messages/components/HostConversationInfo.jsx) | Web React | 9 | 37 | 0 | 1 | 1 |
| [F00499 frontend/src/pages/host/messages/components/HostConversationSidebar.jsx](../frontend/src/pages/host/messages/components/HostConversationSidebar.jsx) | Web React | 3 | 11 | 0 | 1 | 1 |
| [F00518 frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx](../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx) | Web React | 3 | 11 | 0 | 1 | 9 |
| [F00519 frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx](../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx) | Web React | 12 | 18 | 0 | 1 | 7 |
| [F00534 frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx](../frontend/src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx) | Web React | 4 | 5 | 0 | 1 | 1 |
| [F00535 frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx](../frontend/src/pages/tenant/messages/components/TenantConversationDetails.jsx) | Web React | 4 | 18 | 0 | 1 | 1 |
| [F00536 frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx](../frontend/src/pages/tenant/messages/components/TenantConversationSidebar.jsx) | Web React | 1 | 7 | 0 | 1 | 1 |
| [F00578 frontend/src/services/messaging-media.js](../frontend/src/services/messaging-media.js) | Web React | 1 | 0 | 0 | 2 | 2 |
| [F00579 frontend/src/services/messaging.js](../frontend/src/services/messaging.js) | Web React | 42 | 0 | 0 | 22 | 2 |
| [F00633 frontend/src/services/support-tickets-store.js](../frontend/src/services/support-tickets-store.js) | Web React | 12 | 0 | 0 | 4 | 2 |
| [F00691 frontend/src/styles/host-messages.css](../frontend/src/styles/host-messages.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00717 frontend/src/styles/host-support-center.css](../frontend/src/styles/host-support-center.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00718 frontend/src/styles/host-support.css](../frontend/src/styles/host-support.css) | Web React | 0 | 0 | 0 | 0 | 0 |
| [F00731 frontend/src/styles/messaging.css](../frontend/src/styles/messaging.css) | Web React | 0 | 0 | 0 | 3 | 0 |
| [F00803 frontend/src/styles/staff-support-center.css](../frontend/src/styles/staff-support-center.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00810 frontend/src/styles/tenant-messages.css](../frontend/src/styles/tenant-messages.css) | Web React | 0 | 0 | 0 | 1 | 0 |
| [F00850 frontend/tests/host-messaging-center.test.js](../frontend/tests/host-messaging-center.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00856 frontend/tests/host-support-center.test.js](../frontend/tests/host-support-center.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00864 frontend/tests/messaging-groups-incidents.test.js](../frontend/tests/messaging-groups-incidents.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00865 frontend/tests/messaging-media.test.js](../frontend/tests/messaging-media.test.js) | Kiểm thử | 0 | 0 | 0 | 0 | 1 |
| [F00866 frontend/tests/messaging.test.js](../frontend/tests/messaging.test.js) | Kiểm thử | 12 | 0 | 0 | 0 | 1 |
| [F00918 frontend/tests/staff-support-management.test.js](../frontend/tests/staff-support-management.test.js) | Kiểm thử | 1 | 0 | 0 | 0 | 1 |
| [F00922 frontend/tests/tenant-messaging-center.test.js](../frontend/tests/tenant-messaging-center.test.js) | Kiểm thử | 2 | 0 | 0 | 0 | 0 |
| [F01291 sql/migrations/20261129_multi_month_billing_cycle_support.sql](../sql/migrations/20261129_multi_month_billing_cycle_support.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01311 sql/migrations/20261214_messaging_groups_incidents.sql](../sql/migrations/20261214_messaging_groups_incidents.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01312 sql/migrations/20261214_messaging_groups_incidents_rollback.sql](../sql/migrations/20261214_messaging_groups_incidents_rollback.sql) | MySQL | 0 | 0 | 0 | 0 | 0 |
| [F01376 src/main/java/org/hlrcs/controller/IncidentReportController.java](../src/main/java/org/hlrcs/controller/IncidentReportController.java) | Backend Spring Boot | 11 | 0 | 11 | 0 | 3 |
| [F01378 src/main/java/org/hlrcs/controller/MessagingController.java](../src/main/java/org/hlrcs/controller/MessagingController.java) | Backend Spring Boot | 7 | 0 | 7 | 0 | 2 |
| [F01379 src/main/java/org/hlrcs/controller/MessagingHubController.java](../src/main/java/org/hlrcs/controller/MessagingHubController.java) | Backend Spring Boot | 19 | 0 | 19 | 0 | 9 |
| [F01513 src/main/java/org/hlrcs/entity/DirectConversation.java](../src/main/java/org/hlrcs/entity/DirectConversation.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01514 src/main/java/org/hlrcs/entity/DirectMessage.java](../src/main/java/org/hlrcs/entity/DirectMessage.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01515 src/main/java/org/hlrcs/entity/DirectMessageAttachment.java](../src/main/java/org/hlrcs/entity/DirectMessageAttachment.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01522 src/main/java/org/hlrcs/entity/IncidentReport.java](../src/main/java/org/hlrcs/entity/IncidentReport.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01523 src/main/java/org/hlrcs/entity/IncidentReportAttachment.java](../src/main/java/org/hlrcs/entity/IncidentReportAttachment.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01524 src/main/java/org/hlrcs/entity/IncidentReportHistory.java](../src/main/java/org/hlrcs/entity/IncidentReportHistory.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01540 src/main/java/org/hlrcs/entity/PropertyGroupAttachment.java](../src/main/java/org/hlrcs/entity/PropertyGroupAttachment.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01541 src/main/java/org/hlrcs/entity/PropertyGroupChat.java](../src/main/java/org/hlrcs/entity/PropertyGroupChat.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01542 src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01543 src/main/java/org/hlrcs/entity/PropertyGroupMember.java](../src/main/java/org/hlrcs/entity/PropertyGroupMember.java) | Backend Spring Boot | 1 | 0 | 0 | 4 | 0 |
| [F01544 src/main/java/org/hlrcs/entity/PropertyGroupMessage.java](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java) | Backend Spring Boot | 0 | 0 | 0 | 2 | 0 |
| [F01583 src/main/java/org/hlrcs/entity/SupportLog.java](../src/main/java/org/hlrcs/entity/SupportLog.java) | Backend Spring Boot | 0 | 0 | 0 | 0 | 0 |
| [F01584 src/main/java/org/hlrcs/entity/SupportRequest.java](../src/main/java/org/hlrcs/entity/SupportRequest.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 1 |
| [F01603 src/main/java/org/hlrcs/entity/enums/SupportStatus.java](../src/main/java/org/hlrcs/entity/enums/SupportStatus.java) | Backend Spring Boot | 0 | 0 | 0 | 1 | 0 |
| [F01638 src/main/java/org/hlrcs/repository/DirectConversationRepository.java](../src/main/java/org/hlrcs/repository/DirectConversationRepository.java) | Backend Spring Boot | 3 | 0 | 0 | 2 | 1 |
| [F01639 src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java](../src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java) | Backend Spring Boot | 8 | 0 | 0 | 1 | 1 |
| [F01640 src/main/java/org/hlrcs/repository/DirectMessageRepository.java](../src/main/java/org/hlrcs/repository/DirectMessageRepository.java) | Backend Spring Boot | 6 | 0 | 0 | 1 | 1 |
| [F01647 src/main/java/org/hlrcs/repository/IncidentReportAttachmentRepository.java](../src/main/java/org/hlrcs/repository/IncidentReportAttachmentRepository.java) | Backend Spring Boot | 7 | 0 | 0 | 0 | 1 |
| [F01648 src/main/java/org/hlrcs/repository/IncidentReportHistoryRepository.java](../src/main/java/org/hlrcs/repository/IncidentReportHistoryRepository.java) | Backend Spring Boot | 1 | 0 | 0 | 1 | 1 |
| [F01649 src/main/java/org/hlrcs/repository/IncidentReportRepository.java](../src/main/java/org/hlrcs/repository/IncidentReportRepository.java) | Backend Spring Boot | 8 | 0 | 0 | 2 | 3 |
| [F01663 src/main/java/org/hlrcs/repository/PropertyGroupAttachmentRepository.java](../src/main/java/org/hlrcs/repository/PropertyGroupAttachmentRepository.java) | Backend Spring Boot | 9 | 0 | 0 | 0 | 1 |
| [F01664 src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java](../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java) | Backend Spring Boot | 5 | 0 | 0 | 2 | 1 |
| [F01665 src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java](../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java) | Backend Spring Boot | 6 | 0 | 0 | 3 | 2 |
| [F01666 src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java](../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java) | Backend Spring Boot | 7 | 0 | 0 | 2 | 1 |
| [F01667 src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java](../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java) | Backend Spring Boot | 6 | 0 | 0 | 1 | 1 |
| [F01703 src/main/java/org/hlrcs/repository/SupportRequestRepository.java](../src/main/java/org/hlrcs/repository/SupportRequestRepository.java) | Backend Spring Boot | 1 | 0 | 0 | 1 | 1 |
| [F01743 src/main/java/org/hlrcs/service/CommunityMessagingContext.java](../src/main/java/org/hlrcs/service/CommunityMessagingContext.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 6 |
| [F01784 src/main/java/org/hlrcs/service/IncidentMessagingContextResolver.java](../src/main/java/org/hlrcs/service/IncidentMessagingContextResolver.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 5 |
| [F01785 src/main/java/org/hlrcs/service/IncidentReportService.java](../src/main/java/org/hlrcs/service/IncidentReportService.java) | Backend Spring Boot | 21 | 0 | 0 | 2 | 19 |
| [F01791 src/main/java/org/hlrcs/service/MessagingChanged.java](../src/main/java/org/hlrcs/service/MessagingChanged.java) | Backend Spring Boot | 1 | 0 | 0 | 1 | 0 |
| [F01792 src/main/java/org/hlrcs/service/MessagingContextResolver.java](../src/main/java/org/hlrcs/service/MessagingContextResolver.java) | Backend Spring Boot | 2 | 0 | 0 | 0 | 0 |
| [F01793 src/main/java/org/hlrcs/service/MessagingMediaService.java](../src/main/java/org/hlrcs/service/MessagingMediaService.java) | Backend Spring Boot | 6 | 0 | 0 | 3 | 3 |
| [F01794 src/main/java/org/hlrcs/service/MessagingService.java](../src/main/java/org/hlrcs/service/MessagingService.java) | Backend Spring Boot | 18 | 0 | 0 | 4 | 7 |
| [F01810 src/main/java/org/hlrcs/service/PropertyGroupInvitationEmail.java](../src/main/java/org/hlrcs/service/PropertyGroupInvitationEmail.java) | Backend Spring Boot | 1 | 0 | 0 | 1 | 1 |
| [F01811 src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java](../src/main/java/org/hlrcs/service/PropertyGroupLifecycleService.java) | Backend Spring Boot | 23 | 0 | 0 | 6 | 21 |
| [F01812 src/main/java/org/hlrcs/service/PropertyGroupService.java](../src/main/java/org/hlrcs/service/PropertyGroupService.java) | Backend Spring Boot | 23 | 0 | 0 | 2 | 15 |
| [F01918 src/test/java/org/hlrcs/MessagingTests.java](../src/test/java/org/hlrcs/MessagingTests.java) | Kiểm thử | 21 | 0 | 0 | 0 | 2 |
| [F01926 src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java](../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java) | Kiểm thử | 12 | 0 | 0 | 0 | 4 |
| [F01928 src/test/java/org/hlrcs/RegistrationOtpTestSupport.java](../src/test/java/org/hlrcs/RegistrationOtpTestSupport.java) | Kiểm thử | 2 | 0 | 0 | 0 | 4 |
| [F01970 src/test/java/org/hlrcs/service/CommunityUnitSupport.java](../src/test/java/org/hlrcs/service/CommunityUnitSupport.java) | Kiểm thử | 10 | 0 | 0 | 0 | 1 |

## Tệp chỉ đọc

[sql/schema.sql](../sql/schema.sql) · EXCLUDED khỏi phần sửa vì sinh từ ERD. Đối chiếu ưu tiên mô hình JPA.
