# M01 · Điện, nước và phí dịch vụ

Nhóm khai báo Java, DTO, bản ghi và ràng buộc. Field không có annotation vẫn có thể được kiểm tra trong service. Không suy ra kiểu JSON của toàn bộ response từ trường entity.

[Tiến độ chung](../DOCUMENTATION_PROGRESS.md) · [Tệp](../FILE_INDEX.md) · [Điểm vào HTTP](../API_DOCUMENTATION.md)

## Lớp và kiểu

| Nơi khai báo | Loại | Lớp cha | Annotation |
| --- | --- | --- | --- |
| [Y00120 RoomUtilityController](../../src/main/java/org/hlrcs/controller/RoomUtilityController.java#L19) | `CLASS` | — | `@RestController` · `@RequestMapping` · `@PreAuthorize` · `@RequiredArgsConstructor` |
| [Y00140 UtilityModuleController](../../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L22) | `CLASS` | — | `@RestController` · `@RequestMapping` · `@PreAuthorize` · `@RequiredArgsConstructor` |
| [Y00282 RoomUtilityRequest](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L19) | `RECORD` | — | — |
| [Y00283 Entry](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L29) | `RECORD` | — | — |
| [Y00290 UtilityModuleRequest](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L21) | `CLASS` | — | — |
| [Y00291 ConfigSave](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L26) | `RECORD` | — | — |
| [Y00292 ElectricityEntry](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L42) | `RECORD` | — | — |
| [Y00293 ElectricitySave](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L57) | `RECORD` | — | — |
| [Y00294 WaterEntry](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L69) | `RECORD` | — | — |
| [Y00295 WaterSave](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L84) | `RECORD` | — | — |
| [Y00296 MeterBaselineSave](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L96) | `RECORD` | — | — |
| [Y00297 NotifyReadings](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L118) | `RECORD` | — | — |
| [Y00433 PropertyUtilityConfig](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L24) | `CLASS` | — | `@Entity` · `@Table` · `@UniqueConstraint` · `@Index` · `@Getter` · `@Setter` |
| [Y00434 WaterCalculationMethod](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L38) | `ENUM` | — | — |
| [Y00466 RoomUtilityMeterBaseline](../../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L20) | `CLASS` | — | `@Entity` · `@Table` · `@Index` · `@Getter` · `@Setter` |
| [Y00467 UtilityType](../../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L33) | `ENUM` | — | — |
| [Y00468 Kind](../../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L41) | `ENUM` | — | — |
| [Y00469 RoomUtilityReading](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) | `CLASS` | — | `@Entity` · `@Table` · `@UniqueConstraint` · `@Index` · `@Getter` · `@Setter` |
| [Y00470 WaterMode](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L33) | `ENUM` | — | — |
| [Y00471 ReadingStatus](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L36) | `ENUM` | — | — |
| [Y00603 PropertyUtilityConfigRepository](../../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L19) | `INTERFACE` | — | — |
| [Y00633 RoomUtilityMeterBaselineRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L19) | `INTERFACE` | — | — |
| [Y00634 RoomUtilityReadingRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L19) | `INTERFACE` | — | — |
| [Y00996 PropertyUtilityConfigService](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L36) | `CLASS` | — | `@Service` · `@RequiredArgsConstructor` |
| [Y00997 ConfigItem](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L47) | `RECORD` | — | — |
| [Y00998 LegacyRateHint](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L60) | `RECORD` | — | — |
| [Y00999 ConfigView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L67) | `RECORD` | — | — |
| [Y01111 RoomUtilityService](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L41) | `CLASS` | — | `@Service` · `@RequiredArgsConstructor` |
| [Y01112 Ledger](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L55) | `RECORD` | — | — |
| [Y01113 Row](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L57) | `RECORD` | — | — |
| [Y01114 Stay](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L63) | `RECORD` | — | — |
| [Y01115 Saved](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L65) | `RECORD` | — | — |
| [Y01116 Target](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L71) | `RECORD` | — | — |
| [Y01117 Scope](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L74) | `RECORD` | — | — |
| [Y01118 Baseline](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L78) | `RECORD` | — | — |
| [Y01119 BillingPeriod](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L82) | `RECORD` | — | — |
| [Y01172 UtilityModuleService](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L41) | `CLASS` | — | `@Service` · `@RequiredArgsConstructor` |
| [Y01173 Stats](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L65) | `RECORD` | — | — |
| [Y01174 ElectricityRow](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L78) | `RECORD` | — | — |
| [Y01175 ElectricityLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L111) | `RECORD` | — | — |
| [Y01176 WaterRow](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L125) | `RECORD` | — | — |
| [Y01177 WaterLedger](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L164) | `RECORD` | — | — |
| [Y01178 HistoryReadingItem](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L180) | `RECORD` | — | — |
| [Y01179 BaselineLogItem](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L198) | `RECORD` | — | — |
| [Y01180 UtilityHistory](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L211) | `RECORD` | — | — |
| [Y01181 Target](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L220) | `RECORD` | — | — |
| [Y01182 Scope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L233) | `RECORD` | — | — |
| [Y01183 ElectricityTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L249) | `RECORD` | — | — |
| [Y01184 WaterTerms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L251) | `RECORD` | — | — |
| [Y01185 ResolvedPrevious](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L254) | `RECORD` | — | — |
| [Y01281 UtilityModuleSeparationTests](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L40) | `CLASS` | — | `@SpringBootTest` · `@ActiveProfiles` · `@TestPropertySource` |

## DTO và record

| Nơi khai báo | Kiểu | Ràng buộc | Tham chiếu trực tiếp từ chữ ký API |
| --- | --- | --- | --- |
| [V00940 RoomUtilityRequest.propertyId](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L22) | `Integer` | `@NotNull @Positive` | `A00349` |
| [V00941 RoomUtilityRequest.month](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L24) | `String` | `@NotBlank @Pattern(mẫu tại nguồn)` | `A00349` |
| [V00942 RoomUtilityRequest.entries](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L26) | `List<@NotNull @Valid Entry>` | `@NotNull @Size(min = 1, max = 500)` | `A00349` |
| [V00943 Entry.roomId](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L32) | `Integer` | `@NotNull @Positive` | — |
| [V00944 Entry.tenancyKey](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L34) | `String` | `@NotBlank @Pattern(mẫu tại nguồn)` | — |
| [V00945 Entry.revision](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L37) | `Long` | `@PositiveOrZero` | — |
| [V00946 Entry.readOn](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L39) | `LocalDate` | `@NotNull` | — |
| [V00947 Entry.electricityStart](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L41) | `BigDecimal` | `@NotNull @PositiveOrZero @Digits(integer = 9, fraction = 3)` | — |
| [V00948 Entry.electricityEnd](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L43) | `BigDecimal` | `@NotNull @PositiveOrZero @Digits(integer = 9, fraction = 3)` | — |
| [V00949 Entry.electricityRate](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L45) | `BigDecimal` | `@NotNull @PositiveOrZero @Digits(integer = 9, fraction = 0)` | — |
| [V00950 Entry.waterMode](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L47) | `WaterMode` | `@NotNull` | — |
| [V00951 Entry.waterStart](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L49) | `BigDecimal` | `@PositiveOrZero @Digits(integer = 9, fraction = 3)` | — |
| [V00952 Entry.waterEnd](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L51) | `BigDecimal` | `@PositiveOrZero @Digits(integer = 9, fraction = 3)` | — |
| [V00953 Entry.waterRate](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L53) | `BigDecimal` | `@NotNull @PositiveOrZero @Digits(integer = 9, fraction = 0)` | — |
| [V00954 Entry.occupantCount](../../src/main/java/org/hlrcs/dto/request/RoomUtilityRequest.java#L55) | `Integer` | `@Min(0) @Max(200)` | — |
| [V00989 ConfigSave.propertyId](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L29) | `Integer` | `@NotNull @Positive` | `A00400` |
| [V00990 ConfigSave.electricityUnitPrice](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L31) | `BigDecimal` | `@PositiveOrZero @Digits(integer = 9, fraction = 0)` | `A00400` |
| [V00991 ConfigSave.waterCalculationMethod](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L32) | `WaterCalculationMethod` | — | `A00400` |
| [V00992 ConfigSave.waterUnitPrice](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L34) | `BigDecimal` | `@PositiveOrZero @Digits(integer = 9, fraction = 0)` | `A00400` |
| [V00993 ConfigSave.waterMinimumCubicMeters](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L36) | `BigDecimal` | `@PositiveOrZero @Digits(integer = 6, fraction = 3)` | `A00400` |
| [V00994 ConfigSave.effectiveFromMonth](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L38) | `String` | `@Pattern(mẫu tại nguồn)` | `A00400` |
| [V00995 ElectricityEntry.roomId](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L45) | `Integer` | `@NotNull @Positive` | — |
| [V00996 ElectricityEntry.tenancyKey](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L47) | `String` | `@NotBlank @Pattern(mẫu tại nguồn)` | — |
| [V00997 ElectricityEntry.revision](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L50) | `Long` | `@PositiveOrZero` | — |
| [V00998 ElectricityEntry.readOn](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L51) | `LocalDate` | — | — |
| [V00999 ElectricityEntry.currentReading](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L53) | `BigDecimal` | `@NotNull @PositiveOrZero @Digits(integer = 9, fraction = 3)` | — |
| [V01000 ElectricitySave.propertyId](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L60) | `Integer` | `@NotNull @Positive` | `A00402` |
| [V01001 ElectricitySave.month](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L62) | `String` | `@NotBlank @Pattern(mẫu tại nguồn)` | `A00402` |
| [V01002 ElectricitySave.finalizePeriod](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L63) | `boolean` | — | `A00402` |
| [V01003 ElectricitySave.entries](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L65) | `List<@NotNull @Valid ElectricityEntry>` | `@NotNull @Size(min = 1, max = 500)` | `A00402` |
| [V01004 WaterEntry.roomId](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L72) | `Integer` | `@NotNull @Positive` | — |
| [V01005 WaterEntry.tenancyKey](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L74) | `String` | `@NotBlank @Pattern(mẫu tại nguồn)` | — |
| [V01006 WaterEntry.revision](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L77) | `Long` | `@PositiveOrZero` | — |
| [V01007 WaterEntry.readOn](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L78) | `LocalDate` | — | — |
| [V01008 WaterEntry.currentReading](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L80) | `BigDecimal` | `@PositiveOrZero @Digits(integer = 9, fraction = 3)` | — |
| [V01009 WaterSave.propertyId](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L87) | `Integer` | `@NotNull @Positive` | `A00406` |
| [V01010 WaterSave.month](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L89) | `String` | `@NotBlank @Pattern(mẫu tại nguồn)` | `A00406` |
| [V01011 WaterSave.finalizePeriod](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L90) | `boolean` | — | `A00406` |
| [V01012 WaterSave.entries](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L92) | `List<@NotNull @Valid WaterEntry>` | `@NotNull @Size(min = 1, max = 500)` | `A00406` |
| [V01013 MeterBaselineSave.propertyId](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L99) | `Integer` | `@NotNull @Positive` | `A00403` · `A00407` |
| [V01014 MeterBaselineSave.roomId](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L102) | `Integer` | `@NotNull @Positive` | `A00403` · `A00407` |
| [V01015 MeterBaselineSave.tenancyKey](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L104) | `String` | `@Pattern(mẫu tại nguồn)` | `A00403` · `A00407` |
| [V01016 MeterBaselineSave.kind](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L106) | `RoomUtilityMeterBaseline.Kind` | `@NotNull` | `A00403` · `A00407` |
| [V01017 MeterBaselineSave.effectiveDate](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L108) | `LocalDate` | `@NotNull` | `A00403` · `A00407` |
| [V01018 MeterBaselineSave.oldMeterFinalReading](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L110) | `BigDecimal` | `@PositiveOrZero @Digits(integer = 9, fraction = 3)` | `A00403` · `A00407` |
| [V01019 MeterBaselineSave.newMeterStartReading](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L112) | `BigDecimal` | `@NotNull @PositiveOrZero @Digits(integer = 9, fraction = 3)` | `A00403` · `A00407` |
| [V01020 MeterBaselineSave.reason](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L114) | `String` | `@Size(max = 300)` | `A00403` · `A00407` |
| [V01021 NotifyReadings.propertyId](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L121) | `Integer` | `@NotNull @Positive` | `A00409` |
| [V01022 NotifyReadings.month](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L123) | `String` | `@NotBlank @Pattern(mẫu tại nguồn)` | `A00409` |
| [V01023 NotifyReadings.utilityType](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L125) | `RoomUtilityMeterBaseline.UtilityType` | `@NotNull` | `A00409` |
| [V01024 NotifyReadings.tenancyKeys](../../src/main/java/org/hlrcs/dto/request/UtilityModuleRequest.java#L127) | `List<@NotBlank @Pattern(regexp = "[tc]-[0-9]{1,18}") String>` | `@Size(max = 200)` | `A00409` |
| [V05205 ConfigItem.id](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L48) | `Long` | — | — |
| [V05206 ConfigItem.propertyId](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L49) | `Integer` | — | — |
| [V05207 ConfigItem.electricityUnitPrice](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L50) | `BigDecimal` | — | — |
| [V05208 ConfigItem.waterCalculationMethod](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L51) | `WaterCalculationMethod` | — | — |
| [V05209 ConfigItem.waterUnitPrice](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L52) | `BigDecimal` | — | — |
| [V05210 ConfigItem.waterMinimumCubicMeters](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L53) | `BigDecimal` | — | — |
| [V05211 ConfigItem.effectiveFromMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L54) | `String` | — | — |
| [V05212 ConfigItem.effectiveToMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L55) | `String` | — | — |
| [V05213 ConfigItem.updatedAt](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L56) | `LocalDateTime` | — | — |
| [V05214 LegacyRateHint.suggestedElectricityPrice](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L61) | `BigDecimal` | — | — |
| [V05215 LegacyRateHint.suggestedWaterPrice](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L62) | `BigDecimal` | — | — |
| [V05216 LegacyRateHint.hasMixedRoomTypeRates](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L63) | `boolean` | — | — |
| [V05217 ConfigView.propertyId](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L68) | `Integer` | — | `A00399` · `A00400` |
| [V05218 ConfigView.propertyName](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L69) | `String` | — | `A00399` · `A00400` |
| [V05219 ConfigView.editable](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L70) | `boolean` | — | `A00399` · `A00400` |
| [V05220 ConfigView.currentMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L71) | `String` | — | `A00399` · `A00400` |
| [V05221 ConfigView.nextMonth](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L72) | `String` | — | `A00399` · `A00400` |
| [V05222 ConfigView.totalRooms](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L73) | `int` | — | `A00399` · `A00400` |
| [V05223 ConfigView.unfinalizedElectricityCount](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L74) | `int` | — | `A00399` · `A00400` |
| [V05224 ConfigView.unfinalizedWaterCount](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L75) | `int` | — | `A00399` · `A00400` |
| [V05225 ConfigView.activeConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L76) | `ConfigItem` | — | `A00399` · `A00400` |
| [V05226 ConfigView.latestConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L77) | `ConfigItem` | — | `A00399` · `A00400` |
| [V05227 ConfigView.history](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L78) | `List<ConfigItem>` | — | `A00399` · `A00400` |
| [V05228 ConfigView.legacyHint](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L79) | `LegacyRateHint` | — | `A00399` · `A00400` |
| [V06071 Ledger.month](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L55) | `String` | — | `A00310` · `A00311` · `A00348` · `A00349` |
| [V06072 Ledger.currentMonth](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L55) | `String` | — | `A00310` · `A00311` · `A00348` · `A00349` |
| [V06073 Ledger.editable](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L55) | `boolean` | — | `A00310` · `A00311` · `A00348` · `A00349` |
| [V06074 Ledger.rows](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L55) | `List<Row>` | — | `A00310` · `A00311` · `A00348` · `A00349` |
| [V06075 Row.roomId](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L57) | `Integer` | — | — |
| [V06076 Row.roomNumber](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L57) | `String` | — | — |
| [V06077 Row.floor](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L57) | `String` | — | — |
| [V06078 Row.tenancyKey](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L57) | `String` | — | — |
| [V06079 Row.tenantName](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L57) | `String` | — | — |
| [V06080 Row.periodStart](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L58) | `LocalDate` | — | — |
| [V06081 Row.periodEnd](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L58) | `LocalDate` | — | — |
| [V06082 Row.latestReadOn](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L58) | `LocalDate` | — | — |
| [V06083 Row.handover](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L58) | `boolean` | — | — |
| [V06084 Row.issue](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L58) | `String` | — | — |
| [V06085 Row.previousReadOn](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L59) | `LocalDate` | — | — |
| [V06086 Row.suggestedElectricityStart](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L59) | `BigDecimal` | — | — |
| [V06087 Row.suggestedWaterStart](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L59) | `BigDecimal` | — | — |
| [V06088 Row.suggestedOccupants](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L60) | `int` | — | — |
| [V06089 Row.stays](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L60) | `List<Stay>` | — | — |
| [V06090 Row.defaultElectricityRate](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L60) | `BigDecimal` | — | — |
| [V06091 Row.defaultWaterRate](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L60) | `BigDecimal` | — | — |
| [V06092 Row.defaultWaterMode](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L61) | `WaterMode` | — | — |
| [V06093 Row.saved](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L61) | `Saved` | — | — |
| [V06094 Row.sheetMeterReadOn](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L61) | `LocalDate` | — | — |
| [V06095 Stay.joinedOn](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L63) | `LocalDate` | — | — |
| [V06096 Stay.leftOn](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L63) | `LocalDate` | — | — |
| [V06097 Saved.revision](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L65) | `Long` | — | — |
| [V06098 Saved.readOn](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L65) | `LocalDate` | — | — |
| [V06099 Saved.electricityStart](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L65) | `BigDecimal` | — | — |
| [V06100 Saved.electricityEnd](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L65) | `BigDecimal` | — | — |
| [V06101 Saved.electricityRate](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L66) | `BigDecimal` | — | — |
| [V06102 Saved.electricityAmount](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L66) | `String` | — | — |
| [V06103 Saved.waterMode](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L66) | `WaterMode` | — | — |
| [V06104 Saved.waterStart](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L67) | `BigDecimal` | — | — |
| [V06105 Saved.waterEnd](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L67) | `BigDecimal` | — | — |
| [V06106 Saved.waterRate](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L67) | `BigDecimal` | — | — |
| [V06107 Saved.occupantCount](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L68) | `Integer` | — | — |
| [V06108 Saved.waterAmount](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L68) | `String` | — | — |
| [V06109 Target.room](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L71) | `Room` | — | — |
| [V06110 Target.lease](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L71) | `RoomTenancyService.Tenancy` | — | — |
| [V06111 Target.tenancyId](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L71) | `Long` | — | — |
| [V06112 Target.from](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L71) | `LocalDate` | — | — |
| [V06113 Target.until](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L72) | `LocalDate` | — | — |
| [V06114 Target.limit](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L72) | `LocalDate` | — | — |
| [V06115 Target.handover](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L72) | `boolean` | — | — |
| [V06116 Target.issue](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L72) | `String` | — | — |
| [V06117 Scope.property](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L74) | `Property` | — | — |
| [V06118 Scope.month](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L74) | `YearMonth` | — | — |
| [V06119 Scope.today](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L74) | `LocalDate` | — | — |
| [V06120 Scope.targets](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L74) | `List<Target>` | — | — |
| [V06121 Scope.contractById](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L75) | `Map<Long, RentalContract>` | — | — |
| [V06122 Scope.closedDates](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L75) | `Map<Long, LocalDate>` | — | — |
| [V06123 Scope.readings](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L76) | `List<RoomUtilityReading>` | — | — |
| [V06124 Baseline.prior](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L78) | `RoomUtilityReading` | — | — |
| [V06125 Baseline.electricityStart](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L78) | `BigDecimal` | — | — |
| [V06126 Baseline.electricityEnd](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L78) | `BigDecimal` | — | — |
| [V06127 Baseline.waterStart](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L79) | `BigDecimal` | — | — |
| [V06128 Baseline.waterEnd](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L79) | `BigDecimal` | — | — |
| [V06129 BillingPeriod.room](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L82) | `Room` | — | — |
| [V06130 BillingPeriod.lease](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L82) | `RoomTenancyService.Tenancy` | — | — |
| [V06131 BillingPeriod.tenancyId](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L82) | `Long` | — | — |
| [V06132 BillingPeriod.contract](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L82) | `RentalContract` | — | — |
| [V06133 BillingPeriod.issue](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L83) | `String` | — | — |
| [V06134 BillingPeriod.finalReading](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L83) | `RoomUtilityReading` | — | — |
| [V06572 Stats.totalRooms](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L66) | `int` | — | — |
| [V06573 Stats.unrecorded](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L67) | `int` | — | — |
| [V06574 Stats.saved](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L68) | `int` | — | — |
| [V06575 Stats.finalized](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L69) | `int` | — | — |
| [V06576 Stats.needsAttention](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L70) | `int` | — | — |
| [V06577 Stats.futureLease](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L71) | `int` | — | — |
| [V06578 Stats.totalConsumption](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L72) | `BigDecimal` | — | — |
| [V06579 Stats.totalEstimatedAmount](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L73) | `String` | — | — |
| [V06580 Stats.totalFinalizedAmount](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L74) | `String` | — | — |
| [V06581 ElectricityRow.roomId](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L79) | `Integer` | — | — |
| [V06582 ElectricityRow.roomNumber](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L80) | `String` | — | — |
| [V06583 ElectricityRow.floor](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L81) | `String` | — | — |
| [V06584 ElectricityRow.tenancyKey](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L82) | `String` | — | — |
| [V06585 ElectricityRow.tenantName](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L83) | `String` | — | — |
| [V06586 ElectricityRow.periodStart](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L84) | `LocalDate` | — | — |
| [V06587 ElectricityRow.periodEnd](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L85) | `LocalDate` | — | — |
| [V06588 ElectricityRow.latestReadOn](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L86) | `LocalDate` | — | — |
| [V06589 ElectricityRow.handover](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L87) | `boolean` | — | — |
| [V06590 ElectricityRow.roomState](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L88) | `String` | — | — |
| [V06591 ElectricityRow.issue](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L89) | `String` | — | — |
| [V06592 ElectricityRow.status](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L90) | `String` | — | — |
| [V06593 ElectricityRow.previousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L91) | `BigDecimal` | — | — |
| [V06594 ElectricityRow.previousSource](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L92) | `String` | — | — |
| [V06595 ElectricityRow.previousSourceDetail](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L93) | `String` | — | — |
| [V06596 ElectricityRow.previousReadOn](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L94) | `LocalDate` | — | — |
| [V06597 ElectricityRow.contractCode](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L95) | `String` | — | — |
| [V06598 ElectricityRow.gapWarning](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L96) | `String` | — | — |
| [V06599 ElectricityRow.vacancyConsumption](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L97) | `BigDecimal` | — | — |
| [V06600 ElectricityRow.previousTenantFinalReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L98) | `BigDecimal` | — | — |
| [V06601 ElectricityRow.currentReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L99) | `BigDecimal` | — | — |
| [V06602 ElectricityRow.consumption](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L100) | `BigDecimal` | — | — |
| [V06603 ElectricityRow.unitPrice](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L101) | `BigDecimal` | — | — |
| [V06604 ElectricityRow.amount](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L102) | `String` | — | — |
| [V06605 ElectricityRow.readOn](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L103) | `LocalDate` | — | — |
| [V06606 ElectricityRow.revision](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L104) | `Long` | — | — |
| [V06607 ElectricityRow.finalizedAt](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L105) | `Instant` | — | — |
| [V06608 ElectricityRow.billedInBillId](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L106) | `Long` | — | — |
| [V06609 ElectricityRow.pricingSource](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L107) | `String` | — | — |
| [V06610 ElectricityLedger.propertyId](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L112) | `Integer` | — | `A00401` · `A00402` |
| [V06611 ElectricityLedger.propertyName](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L113) | `String` | — | `A00401` · `A00402` |
| [V06612 ElectricityLedger.month](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L114) | `String` | — | `A00401` · `A00402` |
| [V06613 ElectricityLedger.currentMonth](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L115) | `String` | — | `A00401` · `A00402` |
| [V06614 ElectricityLedger.editable](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L116) | `boolean` | — | `A00401` · `A00402` |
| [V06615 ElectricityLedger.configured](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L117) | `boolean` | — | `A00401` · `A00402` |
| [V06616 ElectricityLedger.electricityUnitPrice](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L118) | `BigDecimal` | — | `A00401` · `A00402` |
| [V06617 ElectricityLedger.configEffectiveFrom](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L119) | `String` | — | `A00401` · `A00402` |
| [V06618 ElectricityLedger.stats](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L120) | `Stats` | — | `A00401` · `A00402` |
| [V06619 ElectricityLedger.rows](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L121) | `List<ElectricityRow>` | — | `A00401` · `A00402` |
| [V06620 WaterRow.roomId](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L126) | `Integer` | — | — |
| [V06621 WaterRow.roomNumber](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L127) | `String` | — | — |
| [V06622 WaterRow.floor](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L128) | `String` | — | — |
| [V06623 WaterRow.tenancyKey](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L129) | `String` | — | — |
| [V06624 WaterRow.tenantName](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L130) | `String` | — | — |
| [V06625 WaterRow.periodStart](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L131) | `LocalDate` | — | — |
| [V06626 WaterRow.periodEnd](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L132) | `LocalDate` | — | — |
| [V06627 WaterRow.latestReadOn](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L133) | `LocalDate` | — | — |
| [V06628 WaterRow.handover](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L134) | `boolean` | — | — |
| [V06629 WaterRow.roomState](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L135) | `String` | — | — |
| [V06630 WaterRow.issue](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L136) | `String` | — | — |
| [V06631 WaterRow.status](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L137) | `String` | — | — |
| [V06632 WaterRow.calculationMethod](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L138) | `WaterCalculationMethod` | — | — |
| [V06633 WaterRow.previousReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L139) | `BigDecimal` | — | — |
| [V06634 WaterRow.previousSource](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L140) | `String` | — | — |
| [V06635 WaterRow.previousSourceDetail](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L141) | `String` | — | — |
| [V06636 WaterRow.previousReadOn](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L142) | `LocalDate` | — | — |
| [V06637 WaterRow.contractCode](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L143) | `String` | — | — |
| [V06638 WaterRow.gapWarning](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L144) | `String` | — | — |
| [V06639 WaterRow.vacancyConsumption](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L145) | `BigDecimal` | — | — |
| [V06640 WaterRow.previousTenantFinalReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L146) | `BigDecimal` | — | — |
| [V06641 WaterRow.currentReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L147) | `BigDecimal` | — | — |
| [V06642 WaterRow.consumption](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L148) | `BigDecimal` | — | — |
| [V06643 WaterRow.occupantCount](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L149) | `Integer` | — | — |
| [V06644 WaterRow.activeOccupantsFromTenancy](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L150) | `int` | — | — |
| [V06645 WaterRow.midPeriodOccupantChange](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L151) | `boolean` | — | — |
| [V06646 WaterRow.occupantNames](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L152) | `List<String>` | — | — |
| [V06647 WaterRow.unitPrice](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L153) | `BigDecimal` | — | — |
| [V06648 WaterRow.amount](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L154) | `String` | — | — |
| [V06649 WaterRow.readOn](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L155) | `LocalDate` | — | — |
| [V06650 WaterRow.revision](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L156) | `Long` | — | — |
| [V06651 WaterRow.finalizedAt](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L157) | `Instant` | — | — |
| [V06652 WaterRow.billedInBillId](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L158) | `Long` | — | — |
| [V06653 WaterRow.minimumCubicMeters](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L159) | `BigDecimal` | — | — |
| [V06654 WaterRow.pricingSource](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L160) | `String` | — | — |
| [V06655 WaterLedger.propertyId](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L165) | `Integer` | — | `A00405` · `A00406` |
| [V06656 WaterLedger.propertyName](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L166) | `String` | — | `A00405` · `A00406` |
| [V06657 WaterLedger.month](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L167) | `String` | — | `A00405` · `A00406` |
| [V06658 WaterLedger.currentMonth](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L168) | `String` | — | `A00405` · `A00406` |
| [V06659 WaterLedger.editable](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L169) | `boolean` | — | `A00405` · `A00406` |
| [V06660 WaterLedger.configured](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L170) | `boolean` | — | `A00405` · `A00406` |
| [V06661 WaterLedger.calculationMethod](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L171) | `WaterCalculationMethod` | — | `A00405` · `A00406` |
| [V06662 WaterLedger.waterUnitPrice](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L172) | `BigDecimal` | — | `A00405` · `A00406` |
| [V06663 WaterLedger.waterMinimumCubicMeters](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L173) | `BigDecimal` | — | `A00405` · `A00406` |
| [V06664 WaterLedger.configEffectiveFrom](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L174) | `String` | — | `A00405` · `A00406` |
| [V06665 WaterLedger.stats](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L175) | `Stats` | — | `A00405` · `A00406` |
| [V06666 WaterLedger.rows](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L176) | `List<WaterRow>` | — | `A00405` · `A00406` |
| [V06667 HistoryReadingItem.id](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L181) | `Long` | — | — |
| [V06668 HistoryReadingItem.roomId](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L182) | `Integer` | — | — |
| [V06669 HistoryReadingItem.roomNumber](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L183) | `String` | — | — |
| [V06670 HistoryReadingItem.month](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L184) | `String` | — | — |
| [V06671 HistoryReadingItem.readOn](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L185) | `LocalDate` | — | — |
| [V06672 HistoryReadingItem.status](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L186) | `String` | — | — |
| [V06673 HistoryReadingItem.waterMethod](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L187) | `WaterCalculationMethod` | — | — |
| [V06674 HistoryReadingItem.startReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L188) | `BigDecimal` | — | — |
| [V06675 HistoryReadingItem.endReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L189) | `BigDecimal` | — | — |
| [V06676 HistoryReadingItem.consumption](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L190) | `BigDecimal` | — | — |
| [V06677 HistoryReadingItem.occupantCount](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L191) | `Integer` | — | — |
| [V06678 HistoryReadingItem.unitPrice](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L192) | `BigDecimal` | — | — |
| [V06679 HistoryReadingItem.amount](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L193) | `String` | — | — |
| [V06680 HistoryReadingItem.finalizedAt](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L194) | `Instant` | — | — |
| [V06681 BaselineLogItem.id](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L199) | `Long` | — | `A00403` · `A00407` |
| [V06682 BaselineLogItem.roomId](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L200) | `Integer` | — | `A00403` · `A00407` |
| [V06683 BaselineLogItem.roomNumber](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L201) | `String` | — | `A00403` · `A00407` |
| [V06684 BaselineLogItem.kind](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L202) | `String` | — | `A00403` · `A00407` |
| [V06685 BaselineLogItem.effectiveDate](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L203) | `LocalDate` | — | `A00403` · `A00407` |
| [V06686 BaselineLogItem.oldMeterFinalReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L204) | `BigDecimal` | — | `A00403` · `A00407` |
| [V06687 BaselineLogItem.newMeterStartReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L205) | `BigDecimal` | — | `A00403` · `A00407` |
| [V06688 BaselineLogItem.reason](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L206) | `String` | — | `A00403` · `A00407` |
| [V06689 BaselineLogItem.recordedAt](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L207) | `LocalDateTime` | — | `A00403` · `A00407` |
| [V06690 UtilityHistory.propertyId](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L212) | `Integer` | — | `A00404` · `A00408` |
| [V06691 UtilityHistory.propertyName](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L213) | `String` | — | `A00404` · `A00408` |
| [V06692 UtilityHistory.utilityType](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L214) | `UtilityType` | — | `A00404` · `A00408` |
| [V06693 UtilityHistory.readings](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L215) | `List<HistoryReadingItem>` | — | `A00404` · `A00408` |
| [V06694 UtilityHistory.meterLogs](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L216) | `List<BaselineLogItem>` | — | `A00404` · `A00408` |
| [V06695 Target.room](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L221) | `Room` | — | — |
| [V06696 Target.lease](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L222) | `RoomTenancyService.Tenancy` | — | — |
| [V06697 Target.tenancyId](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L223) | `Long` | — | — |
| [V06698 Target.from](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L224) | `LocalDate` | — | — |
| [V06699 Target.until](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L225) | `LocalDate` | — | — |
| [V06700 Target.limit](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L226) | `LocalDate` | — | — |
| [V06701 Target.handover](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L227) | `boolean` | — | — |
| [V06702 Target.roomState](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L228) | `String` | — | — |
| [V06703 Target.issue](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L229) | `String` | — | — |
| [V06704 Scope.property](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L234) | `Property` | — | — |
| [V06705 Scope.month](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L235) | `YearMonth` | — | — |
| [V06706 Scope.today](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L236) | `LocalDate` | — | — |
| [V06707 Scope.targets](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L237) | `List<Target>` | — | — |
| [V06708 Scope.contractById](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L238) | `Map<Long, RentalContract>` | — | — |
| [V06709 Scope.tenancyById](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L239) | `Map<Long, RoomTenancy>` | — | — |
| [V06710 Scope.savedTenanciesByRoom](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L240) | `Map<Integer, List<RoomTenancy>>` | — | — |
| [V06711 Scope.closedDates](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L241) | `Map<Long, LocalDate>` | — | — |
| [V06712 Scope.readings](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L242) | `List<RoomUtilityReading>` | — | — |
| [V06713 Scope.baselinesByRoom](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L243) | `Map<Integer, List<RoomUtilityMeterBaseline>>` | — | — |
| [V06714 Scope.billsByTenancy](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L244) | `Map<Long, RoomBill>` | — | — |
| [V06715 Scope.activeConfig](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L245) | `PropertyUtilityConfig` | — | — |
| [V06716 ElectricityTerms.unitPrice](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L249) | `BigDecimal` | — | — |
| [V06717 ElectricityTerms.source](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L249) | `String` | — | — |
| [V06718 WaterTerms.method](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L251) | `WaterCalculationMethod` | — | — |
| [V06719 WaterTerms.unitPrice](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L251) | `BigDecimal` | — | — |
| [V06720 WaterTerms.minimum](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L251) | `BigDecimal` | — | — |
| [V06721 WaterTerms.source](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L251) | `String` | — | — |
| [V06722 ResolvedPrevious.reading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L255) | `BigDecimal` | — | — |
| [V06723 ResolvedPrevious.source](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L256) | `String` | — | — |
| [V06724 ResolvedPrevious.sourceDetail](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L257) | `String` | — | — |
| [V06725 ResolvedPrevious.date](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L258) | `LocalDate` | — | — |
| [V06726 ResolvedPrevious.contractCode](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L259) | `String` | — | — |
| [V06727 ResolvedPrevious.gapWarning](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L260) | `String` | — | — |
| [V06728 ResolvedPrevious.vacancyConsumption](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L261) | `BigDecimal` | — | — |
| [V06729 ResolvedPrevious.previousTenantFinalReading](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L262) | `BigDecimal` | — | — |

## Repository

Đọc phần sau By cùng kiểu tham số để hiểu tiêu chí của phương thức suy dẫn. Query, Lock và Modifying áp dụng theo annotation. Đây là JPQL hoặc biểu thức mô tả, không xác nhận SQL do trình điều khiển thực thi.

| Phương thức | Bảng | Tham số | Kiểu trả về | Khai báo truy vấn và khóa | Nơi gọi |
| --- | --- | --- | --- | --- | --- |
| [PropertyUtilityConfigRepository.findByPropertyIdAndOwnerIdOrderByEffectiveFromDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L26) | `property_utility_configs` | `propertyId · Integer` · `ownerId · Integer` | `List<PropertyUtilityConfig>` | — | [H08452 PropertyUtilityConfigService.saveConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L129)<br>[H08453 PropertyUtilityConfigService.buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L210) |
| [PropertyUtilityConfigRepository.findByPropertyIdAndOwnerIdAndEffectiveFrom](../../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L33) | `property_utility_configs` | `propertyId · Integer` · `ownerId · Integer` · `effectiveFrom · LocalDate` | `Optional<PropertyUtilityConfig>` | — | [H08452 PropertyUtilityConfigService.saveConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L129) |
| [PropertyUtilityConfigRepository.findFirstByPropertyIdAndOwnerIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDescIdDesc](../../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L39) | `property_utility_configs` | `propertyId · Integer` · `ownerId · Integer` · `billingMonth · LocalDate` | `Optional<PropertyUtilityConfig>` | — | — |
| [RoomUtilityMeterBaselineRepository.findByOwnerIdAndRoomIdInAndUtilityTypeOrderByEffectiveDateDescIdDesc](../../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L26) | `room_utility_meter_baselines` | `ownerId · Integer` · `roomIds · Collection<Integer>` · `utilityType · UtilityType` | `List<RoomUtilityMeterBaseline>` | — | [H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803) |
| [RoomUtilityMeterBaselineRepository.findByOwnerIdAndRoomIdAndUtilityTypeOrderByEffectiveDateDescIdDesc](../../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L35) | `room_utility_meter_baselines` | `ownerId · Integer` · `roomId · Integer` · `utilityType · UtilityType` | `List<RoomUtilityMeterBaseline>` | — | [H09126 UtilityModuleService.history](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L740) |
| [RoomUtilityMeterBaselineRepository.findByOwnerIdAndPropertyIdAndUtilityTypeOrderByEffectiveDateDescIdDesc](../../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L44) | `room_utility_meter_baselines` | `ownerId · Integer` · `propertyId · Integer` · `utilityType · UtilityType` | `List<RoomUtilityMeterBaseline>` | — | [H09126 UtilityModuleService.history](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L740) |
| [RoomUtilityReadingRepository.findByOwnerIdAndRoomIdInAndBillingMonthBetween](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L26) | `room_utility_readings` | `ownerId · Integer` · `roomIds · Collection<Integer>` · `first · LocalDate` · `last · LocalDate` | `List<RoomUtilityReading>` | — | [H07661 BillingNotificationService.notifyUtilityReadings](../../src/main/java/org/hlrcs/service/BillingNotificationService.java#L559)<br>[H08453 PropertyUtilityConfigService.buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L210) |
| [RoomUtilityReadingRepository.findByOwnerIdAndRoomIdInOrderByBillingMonthDescIdDesc](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L33) | `room_utility_readings` | `ownerId · Integer` · `roomIds · Collection<Integer>` | `List<RoomUtilityReading>` | — | — |
| [RoomUtilityReadingRepository.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L41) | `room_utility_readings` | `ownerId · Integer` · `roomId · Integer` | `List<RoomUtilityReading>` | — | [H08626 RentalContractService.electricityHandoverHint](../../src/main/java/org/hlrcs/service/RentalContractService.java#L272) |
| [RoomUtilityReadingRepository.findOutsideWindow](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L49) | `room_utility_readings` | `tenancyIds · Collection<Long>` · `first · LocalDate` · `last · LocalDate` | `List<RoomUtilityReading>` | `@Query("select r from RoomUtilityReading r\nwhere r.tenancyId in :tenancyIds and (\n r.billingMonth = (select max(p.billingMonth) from RoomUtilityReading p\n where p.tenancyId = r.tenancyId and p.billingMonth < :first)\n or r.billingMonth = (select min(n.billingMonth) from RoomUtilityReading n\n where n.tenancyId = r.tenancyId and n.billingMonth > :last))\n")` | — |
| [RoomUtilityReadingRepository.existsByTenancyIdAndReadOnAfter](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L64) | `room_utility_readings` | `tenancyId · Long` · `date · LocalDate` | `boolean` | — | [H08887 RoomTenancyService.close](../../src/main/java/org/hlrcs/service/RoomTenancyService.java#L353) |
| [RoomUtilityReadingRepository.existsByTenancyId](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L71) | `room_utility_readings` | `tenancyId · Long` | `boolean` | — | [H08880 RoomTenancyService.canReviewSheetHistory](../../src/main/java/org/hlrcs/service/RoomTenancyService.java#L197)<br>[H08885 RoomTenancyService.syncDates](../../src/main/java/org/hlrcs/service/RoomTenancyService.java#L317) |

## Từ trường repository đến bảng

Ghép tên biến gọi với kiểu trường của cùng lớp. Bảng dưới bổ sung cả lời gọi kế thừa từ JpaRepository. Kiểu trường cho biết bảng chính, chưa chứng minh một phép ghi đã commit hoặc mọi nhánh đều gọi phương thức đó. Đọc thân truy vấn khi có join, projection hoặc SQL riêng. Biến cục bộ trùng tên trường có thể gây nhầm.

| Nơi gọi | Biểu thức | Kiểu trường | Bảng JPA |
| --- | --- | --- | --- |
| [H08452 PropertyUtilityConfigService.saveConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L129) | `configs.findByPropertyIdAndOwnerIdAndEffectiveFrom` | [PropertyUtilityConfigRepository](../../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L19) | [property_utility_configs](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L24) |
| [H08452 PropertyUtilityConfigService.saveConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L129) | `configs.saveAndFlush` | [PropertyUtilityConfigRepository](../../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L19) | [property_utility_configs](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L24) |
| [H08452 PropertyUtilityConfigService.saveConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L129) | `configs.findByPropertyIdAndOwnerIdOrderByEffectiveFromDescIdDesc` | [PropertyUtilityConfigRepository](../../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L19) | [property_utility_configs](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L24) |
| [H08452 PropertyUtilityConfigService.saveConfig](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L129) | `configs.saveAllAndFlush` | [PropertyUtilityConfigRepository](../../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L19) | [property_utility_configs](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L24) |
| [H08453 PropertyUtilityConfigService.buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L210) | `rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc` | [RoomRepository](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L15) | [rooms](../../src/main/java/org/hlrcs/entity/Room.java#L21) |
| [H08453 PropertyUtilityConfigService.buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L210) | `readings.findByOwnerIdAndRoomIdInAndBillingMonthBetween` | [RoomUtilityReadingRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L19) | [room_utility_readings](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) |
| [H08453 PropertyUtilityConfigService.buildView](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L210) | `configs.findByPropertyIdAndOwnerIdOrderByEffectiveFromDescIdDesc` | [PropertyUtilityConfigRepository](../../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L19) | [property_utility_configs](../../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L24) |
| [H08454 PropertyUtilityConfigService.buildLegacyHint](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L257) | `roomTypes.findByProperty_PropertyId` | [RoomTypeRepository](../../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L21) | [room_types](../../src/main/java/org/hlrcs/entity/RoomType.java#L19) |
| [H08456 PropertyUtilityConfigService.ownedProperty](../../src/main/java/org/hlrcs/service/PropertyUtilityConfigService.java#L298) | `properties.findById` | [PropertyRepository](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L16) | [properties](../../src/main/java/org/hlrcs/entity/Property.java#L18) |
| [H08911 RoomUtilityService.save](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L121) | `users.findForRegistrationUpdate` | [UserRepository](../../src/main/java/org/hlrcs/repository/UserRepository.java#L19) | [users](../../src/main/java/org/hlrcs/entity/User.java#L21) |
| [H08911 RoomUtilityService.save](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L121) | `readings.saveAllAndFlush` | [RoomUtilityReadingRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L19) | [room_utility_readings](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) |
| [H08912 RoomUtilityService.scope](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L200) | `properties.findById` | [PropertyRepository](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L16) | [properties](../../src/main/java/org/hlrcs/entity/Property.java#L18) |
| [H08912 RoomUtilityService.scope](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L200) | `rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc` | [RoomRepository](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L15) | [rooms](../../src/main/java/org/hlrcs/entity/Room.java#L21) |
| [H08912 RoomUtilityService.scope](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L200) | `tenancies.findByOwnerIdAndRoomIdIn` | [RoomTenancyRepository](../../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L19) | [room_tenancies](../../src/main/java/org/hlrcs/entity/RoomTenancy.java#L22) |
| [H08912 RoomUtilityService.scope](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L200) | `contracts.findByOwnerIdAndRoomIdIn` | [RentalContractRepository](../../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L22) | [rental_contracts](../../src/main/java/org/hlrcs/entity/RentalContract.java#L20) |
| [H08912 RoomUtilityService.scope](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L200) | `readings.findByOwnerIdAndRoomIdInAndBillingMonthBetween` | [RoomUtilityReadingRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L19) | [room_utility_readings](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) |
| [H08912 RoomUtilityService.scope](../../src/main/java/org/hlrcs/service/RoomUtilityService.java#L200) | `readings.findOutsideWindow` | [RoomUtilityReadingRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L19) | [room_utility_readings](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) |
| [H09120 UtilityModuleService.saveElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L291) | `users.findForRegistrationUpdate` | [UserRepository](../../src/main/java/org/hlrcs/repository/UserRepository.java#L19) | [users](../../src/main/java/org/hlrcs/entity/User.java#L21) |
| [H09120 UtilityModuleService.saveElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L291) | `readings.saveAllAndFlush` | [RoomUtilityReadingRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L19) | [room_utility_readings](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) |
| [H09122 UtilityModuleService.saveWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L402) | `users.findForRegistrationUpdate` | [UserRepository](../../src/main/java/org/hlrcs/repository/UserRepository.java#L19) | [users](../../src/main/java/org/hlrcs/entity/User.java#L21) |
| [H09122 UtilityModuleService.saveWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L402) | `readings.saveAllAndFlush` | [RoomUtilityReadingRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L19) | [room_utility_readings](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) |
| [H09123 UtilityModuleService.recordMeterBaseline](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L523) | `properties.findById` | [PropertyRepository](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L16) | [properties](../../src/main/java/org/hlrcs/entity/Property.java#L18) |
| [H09123 UtilityModuleService.recordMeterBaseline](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L523) | `rooms.findById` | [RoomRepository](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L15) | [rooms](../../src/main/java/org/hlrcs/entity/Room.java#L21) |
| [H09123 UtilityModuleService.recordMeterBaseline](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L523) | `tenancies.findById` | [RoomTenancyRepository](../../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L19) | [room_tenancies](../../src/main/java/org/hlrcs/entity/RoomTenancy.java#L22) |
| [H09123 UtilityModuleService.recordMeterBaseline](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L523) | `contracts.findByIdAndOwnerId` | [RentalContractRepository](../../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L22) | [rental_contracts](../../src/main/java/org/hlrcs/entity/RentalContract.java#L20) |
| [H09123 UtilityModuleService.recordMeterBaseline](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L523) | `readings.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc` | [RoomUtilityReadingRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L19) | [room_utility_readings](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) |
| [H09123 UtilityModuleService.recordMeterBaseline](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L523) | `tenancies.saveAndFlush` | [RoomTenancyRepository](../../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L19) | [room_tenancies](../../src/main/java/org/hlrcs/entity/RoomTenancy.java#L22) |
| [H09123 UtilityModuleService.recordMeterBaseline](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L523) | `baselines.saveAndFlush` | [RoomUtilityMeterBaselineRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L19) | [room_utility_meter_baselines](../../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L20) |
| [H09124 UtilityModuleService.finalizeCheckoutElectricityIfPossible](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L624) | `readings.saveAndFlush` | [RoomUtilityReadingRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L19) | [room_utility_readings](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) |
| [H09125 UtilityModuleService.finalizeCheckoutWaterIfPossible](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L678) | `readings.saveAndFlush` | [RoomUtilityReadingRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L19) | [room_utility_readings](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) |
| [H09126 UtilityModuleService.history](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L740) | `properties.findById` | [PropertyRepository](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L16) | [properties](../../src/main/java/org/hlrcs/entity/Property.java#L18) |
| [H09126 UtilityModuleService.history](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L740) | `rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc` | [RoomRepository](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L15) | [rooms](../../src/main/java/org/hlrcs/entity/Room.java#L21) |
| [H09126 UtilityModuleService.history](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L740) | `readings.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc` | [RoomUtilityReadingRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L19) | [room_utility_readings](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) |
| [H09126 UtilityModuleService.history](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L740) | `readings.findByOwnerIdAndRoomIdInOrderByBillingMonthDescIdDesc` | [RoomUtilityReadingRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L19) | [room_utility_readings](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) |
| [H09126 UtilityModuleService.history](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L740) | `baselines.findByOwnerIdAndRoomIdAndUtilityTypeOrderByEffectiveDateDescIdDesc` | [RoomUtilityMeterBaselineRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L19) | [room_utility_meter_baselines](../../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L20) |
| [H09126 UtilityModuleService.history](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L740) | `baselines.findByOwnerIdAndPropertyIdAndUtilityTypeOrderByEffectiveDateDescIdDesc` | [RoomUtilityMeterBaselineRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L19) | [room_utility_meter_baselines](../../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L20) |
| [H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803) | `properties.findById` | [PropertyRepository](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L16) | [properties](../../src/main/java/org/hlrcs/entity/Property.java#L18) |
| [H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803) | `rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc` | [RoomRepository](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L15) | [rooms](../../src/main/java/org/hlrcs/entity/Room.java#L21) |
| [H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803) | `tenancies.findByOwnerIdAndRoomIdIn` | [RoomTenancyRepository](../../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L19) | [room_tenancies](../../src/main/java/org/hlrcs/entity/RoomTenancy.java#L22) |
| [H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803) | `contracts.findByOwnerIdAndRoomIdIn` | [RentalContractRepository](../../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L22) | [rental_contracts](../../src/main/java/org/hlrcs/entity/RentalContract.java#L20) |
| [H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803) | `readings.findByOwnerIdAndRoomIdInAndBillingMonthBetween` | [RoomUtilityReadingRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L19) | [room_utility_readings](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) |
| [H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803) | `readings.findOutsideWindow` | [RoomUtilityReadingRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L19) | [room_utility_readings](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) |
| [H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803) | `baselines.findByOwnerIdAndRoomIdInAndUtilityTypeOrderByEffectiveDateDescIdDesc` | [RoomUtilityMeterBaselineRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L19) | [room_utility_meter_baselines](../../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L20) |
| [H09127 UtilityModuleService.loadScope](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L803) | `bills.findByOwnerIdAndPropertyIdAndBillingMonthOrderByRoomNumberAscIdDesc` | [RoomBillRepository](../../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L22) | [room_bills](../../src/main/java/org/hlrcs/entity/RoomBill.java#L21) |
| [H09140 UtilityModuleService.findPreviousTenantFinalElectricity](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1420) | `readings.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc` | [RoomUtilityReadingRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L19) | [room_utility_readings](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) |
| [H09143 UtilityModuleService.findPreviousTenantFinalWater](../../src/main/java/org/hlrcs/service/UtilityModuleService.java#L1611) | `readings.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc` | [RoomUtilityReadingRepository](../../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L19) | [room_utility_readings](../../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) |
| [H10117 UtilityModuleSeparationTests.host](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L61) | `users.save` | [UserRepository](../../src/main/java/org/hlrcs/repository/UserRepository.java#L19) | [users](../../src/main/java/org/hlrcs/entity/User.java#L21) |
| [H10119 UtilityModuleSeparationTests.electricityUsesContractRateAndHandoverForEachRoomWithoutPropertySettings](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L87) | `properties.save` | [PropertyRepository](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L16) | [properties](../../src/main/java/org/hlrcs/entity/Property.java#L18) |
| [H10119 UtilityModuleSeparationTests.electricityUsesContractRateAndHandoverForEachRoomWithoutPropertySettings](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L87) | `types.save` | [RoomTypeRepository](../../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L21) | [room_types](../../src/main/java/org/hlrcs/entity/RoomType.java#L19) |
| [H10119 UtilityModuleSeparationTests.electricityUsesContractRateAndHandoverForEachRoomWithoutPropertySettings](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L87) | `rooms.save` | [RoomRepository](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L15) | [rooms](../../src/main/java/org/hlrcs/entity/Room.java#L21) |
| [H10119 UtilityModuleSeparationTests.electricityUsesContractRateAndHandoverForEachRoomWithoutPropertySettings](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L87) | `contracts.save` | [RentalContractRepository](../../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L22) | [rental_contracts](../../src/main/java/org/hlrcs/entity/RentalContract.java#L20) |
| [H10119 UtilityModuleSeparationTests.electricityUsesContractRateAndHandoverForEachRoomWithoutPropertySettings](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L87) | `tenancies.save` | [RoomTenancyRepository](../../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L19) | [room_tenancies](../../src/main/java/org/hlrcs/entity/RoomTenancy.java#L22) |
| [H10120 UtilityModuleSeparationTests.waterUsesEachContractWithoutPropertySettingsAndKeepsFinalizedAmounts](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L173) | `properties.save` | [PropertyRepository](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L16) | [properties](../../src/main/java/org/hlrcs/entity/Property.java#L18) |
| [H10120 UtilityModuleSeparationTests.waterUsesEachContractWithoutPropertySettingsAndKeepsFinalizedAmounts](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L173) | `types.save` | [RoomTypeRepository](../../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L21) | [room_types](../../src/main/java/org/hlrcs/entity/RoomType.java#L19) |
| [H10120 UtilityModuleSeparationTests.waterUsesEachContractWithoutPropertySettingsAndKeepsFinalizedAmounts](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L173) | `rooms.save` | [RoomRepository](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L15) | [rooms](../../src/main/java/org/hlrcs/entity/Room.java#L21) |
| [H10120 UtilityModuleSeparationTests.waterUsesEachContractWithoutPropertySettingsAndKeepsFinalizedAmounts](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L173) | `contracts.save` | [RentalContractRepository](../../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L22) | [rental_contracts](../../src/main/java/org/hlrcs/entity/RentalContract.java#L20) |
| [H10120 UtilityModuleSeparationTests.waterUsesEachContractWithoutPropertySettingsAndKeepsFinalizedAmounts](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L173) | `tenancies.save` | [RoomTenancyRepository](../../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L19) | [room_tenancies](../../src/main/java/org/hlrcs/entity/RoomTenancy.java#L22) |
| [H10121 UtilityModuleSeparationTests.fullSeparatedElectricityWaterConfigAndIndependentBillingLifecycle](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L255) | `properties.save` | [PropertyRepository](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L16) | [properties](../../src/main/java/org/hlrcs/entity/Property.java#L18) |
| [H10121 UtilityModuleSeparationTests.fullSeparatedElectricityWaterConfigAndIndependentBillingLifecycle](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L255) | `types.save` | [RoomTypeRepository](../../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L21) | [room_types](../../src/main/java/org/hlrcs/entity/RoomType.java#L19) |
| [H10121 UtilityModuleSeparationTests.fullSeparatedElectricityWaterConfigAndIndependentBillingLifecycle](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L255) | `rooms.save` | [RoomRepository](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L15) | [rooms](../../src/main/java/org/hlrcs/entity/Room.java#L21) |
| [H10121 UtilityModuleSeparationTests.fullSeparatedElectricityWaterConfigAndIndependentBillingLifecycle](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L255) | `tenancies.save` | [RoomTenancyRepository](../../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L19) | [room_tenancies](../../src/main/java/org/hlrcs/entity/RoomTenancy.java#L22) |
| [H10122 UtilityModuleSeparationTests.independentElectricityAndWaterSettingsPlusMinimumWaterCubicMeters](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L421) | `properties.save` | [PropertyRepository](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L16) | [properties](../../src/main/java/org/hlrcs/entity/Property.java#L18) |
| [H10122 UtilityModuleSeparationTests.independentElectricityAndWaterSettingsPlusMinimumWaterCubicMeters](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L421) | `types.save` | [RoomTypeRepository](../../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L21) | [room_types](../../src/main/java/org/hlrcs/entity/RoomType.java#L19) |
| [H10122 UtilityModuleSeparationTests.independentElectricityAndWaterSettingsPlusMinimumWaterCubicMeters](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L421) | `rooms.save` | [RoomRepository](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L15) | [rooms](../../src/main/java/org/hlrcs/entity/Room.java#L21) |
| [H10122 UtilityModuleSeparationTests.independentElectricityAndWaterSettingsPlusMinimumWaterCubicMeters](../../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L421) | `tenancies.save` | [RoomTenancyRepository](../../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L19) | [room_tenancies](../../src/main/java/org/hlrcs/entity/RoomTenancy.java#L22) |
