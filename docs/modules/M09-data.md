# M09 · Bản đồ và địa chỉ

Nhóm khai báo Java, DTO, bản ghi và ràng buộc. Field không có annotation vẫn có thể được kiểm tra trong service. Không suy ra kiểu JSON của toàn bộ response từ trường entity.

[Tiến độ chung](../DOCUMENTATION_PROGRESS.md) · [Tệp](../FILE_INDEX.md) · [Điểm vào HTTP](../API_DOCUMENTATION.md)

## Lớp và kiểu

| Nơi khai báo | Loại | Lớp cha | Annotation |
| --- | --- | --- | --- |
| [Y00087 PropertyLocationController](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L20) | `CLASS` | — | `@RestController` · `@RequiredArgsConstructor` · `@RequestMapping` · `@PreAuthorize` |
| [Y00088 Search](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L26) | `RECORD` | — | — |
| [Y00089 Place](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L28) | `RECORD` | — | — |
| [Y00090 Pin](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L30) | `RECORD` | — | — |
| [Y00977 PropertyLocationService](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L29) | `CLASS` | — | `@Service` |
| [Y00978 Place](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L47) | `RECORD` | — | — |
| [Y00979 Nearby](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L49) | `RECORD` | — | — |
| [Y00980 Location](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L51) | `RECORD` | — | — |
| [Y00981 SearchSuggestion](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L54) | `RECORD` | — | — |
| [Y00982 ResolvedPlace](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L57) | `RECORD` | — | — |
| [Y00983 MobileLookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L59) | `RECORD` | — | — |
| [Y00984 MapTarget](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L61) | `RECORD` | — | — |
| [Y00985 Cached](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L63) | `RECORD` | — | — |
| [Y01189 VietmapLocationService](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L24) | `CLASS` | — | `@Service` |
| [Y01190 Cached](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L35) | `RECORD` | — | — |
| [Y01191 Suggestion](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L37) | `RECORD` | — | — |
| [Y01192 Status](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L39) | `RECORD` | — | — |
| [Y01336 PropertyLocationServiceTests](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L28) | `CLASS` | — | — |
| [Y01355 VietmapLocationServiceTests](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L19) | `CLASS` | — | — |

## DTO và record

| Nơi khai báo | Kiểu | Ràng buộc | Tham chiếu trực tiếp từ chữ ký API |
| --- | --- | --- | --- |
| [V00163 Search.text](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L26) | `String` | `@NotBlank @Size(max = 200)` | `A00264` |
| [V00164 Search.latitude](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L26) | `Double` | — | `A00264` |
| [V00165 Search.longitude](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L26) | `Double` | — | `A00264` |
| [V00166 Place.refId](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L28) | `String` | `@NotBlank @Size(max = 4096)` | `A00265` |
| [V00167 Pin.latitude](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L30) | `Double` | `@NotNull` | `A00266` |
| [V00168 Pin.longitude](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L30) | `Double` | `@NotNull` | `A00266` |
| [V05097 Place.id](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L47) | `String` | — | `A00265` |
| [V05098 Place.name](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L47) | `String` | — | `A00265` |
| [V05099 Place.category](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L47) | `String` | — | `A00265` |
| [V05100 Place.latitude](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L47) | `double` | — | `A00265` |
| [V05101 Place.longitude](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L47) | `double` | — | `A00265` |
| [V05102 Place.distanceMeters](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L47) | `long` | — | `A00265` |
| [V05103 Nearby.places](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L49) | `List<Place>` | — | `A00002` |
| [V05104 Nearby.attribution](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L49) | `String` | — | `A00002` |
| [V05105 Location.latitude](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L51) | `double` | — | `A00136` · `A00265` · `A00266` · `A00267` |
| [V05106 Location.longitude](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L51) | `double` | — | `A00136` · `A00265` · `A00266` · `A00267` |
| [V05107 Location.addressDetail](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L51) | `String` | — | `A00136` · `A00265` · `A00266` · `A00267` |
| [V05108 Location.commune](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L51) | `String` | — | `A00136` · `A00265` · `A00266` · `A00267` |
| [V05109 Location.nearby](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L51) | `String` | — | `A00136` · `A00265` · `A00266` · `A00267` |
| [V05110 Location.places](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L52) | `List<Place>` | — | `A00136` · `A00265` · `A00266` · `A00267` |
| [V05111 Location.warnings](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L52) | `List<String>` | — | `A00136` · `A00265` · `A00266` · `A00267` |
| [V05112 Location.attribution](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L52) | `String` | — | `A00136` · `A00265` · `A00266` · `A00267` |
| [V05113 SearchSuggestion.id](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L54) | `String` | — | `A00003` |
| [V05114 SearchSuggestion.refId](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L54) | `String` | — | `A00003` |
| [V05115 SearchSuggestion.display](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L54) | `String` | — | `A00003` |
| [V05116 SearchSuggestion.latitude](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L54) | `Double` | — | `A00003` |
| [V05117 SearchSuggestion.longitude](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L54) | `Double` | — | `A00003` |
| [V05118 SearchSuggestion.commune](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L55) | `String` | — | `A00003` |
| [V05119 SearchSuggestion.provider](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L55) | `String` | — | `A00003` |
| [V05120 ResolvedPlace.latitude](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L57) | `double` | — | `A00004` · `A00005` |
| [V05121 ResolvedPlace.longitude](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L57) | `double` | — | `A00004` · `A00005` |
| [V05122 ResolvedPlace.display](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L57) | `String` | — | `A00004` · `A00005` |
| [V05123 ResolvedPlace.commune](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L57) | `String` | — | `A00004` · `A00005` |
| [V05124 ResolvedPlace.attribution](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L57) | `String` | — | `A00004` · `A00005` |
| [V05125 MobileLookup.location](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L59) | `Location` | — | `A00137` · `A00268` |
| [V05126 MobileLookup.addressQuery](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L59) | `String` | — | `A00137` · `A00268` |
| [V05127 MapTarget.point](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L61) | `double[]` | — | — |
| [V05128 MapTarget.addressQuery](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L61) | `String` | — | — |
| [V05129 Cached.at](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L63) | `long` | — | — |
| [V05130 Cached.value](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L63) | `Object` | — | — |
| [V06747 Cached.until](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L35) | `long` | — | — |
| [V06748 Cached.value](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L35) | `JsonNode` | — | — |
| [V06749 Suggestion.refId](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L37) | `String` | — | `A00153` · `A00264` · `A00274` · `A00275` |
| [V06750 Suggestion.display](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L37) | `String` | — | `A00153` · `A00264` · `A00274` · `A00275` |
| [V06751 Suggestion.commune](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L37) | `String` | — | `A00153` · `A00264` · `A00274` · `A00275` |
| [V06752 Status.enabled](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L39) | `boolean` | — | `A00263` |
| [V06753 Status.provider](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L39) | `String` | — | `A00263` |

## Repository

Đọc phần sau By cùng kiểu tham số để hiểu tiêu chí của phương thức suy dẫn. Query, Lock và Modifying áp dụng theo annotation. Đây là JPQL hoặc biểu thức mô tả, không xác nhận SQL do trình điều khiển thực thi.

| Phương thức | Bảng | Tham số | Kiểu trả về | Khai báo truy vấn và khóa | Nơi gọi |
| --- | --- | --- | --- | --- | --- |
