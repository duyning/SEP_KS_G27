/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho phòng · bảng tính.
 * Phụ thuộc nội bộ gồm «RentalContractRequest.java», «RoomSheetData.java», «GoogleSheetClient.java», «RealtimeDeliveryTests.java».
 * Được tham chiếu từ «RoomSheetSyncService.java», «RoomSheetSyncTests.java», «CommunityMediaUnitTest.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomSheetManagementData», «Columns», «indexes», «Person», «Draft», «start», «Result».
 * RoomSheetManagementData.java · F01842 · docs/modules/M05.md.
 */
package org.hlrcs.service;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.hlrcs.dto.request.RentalContractRequest;
import org.hlrcs.service.RoomSheetData.Mapping;
import org.hlrcs.service.RoomSheetData.Read;
import org.hlrcs.service.RoomSheetData.Source;
import org.hlrcs.service.sheets.GoogleSheetClient.Cell;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.function.IntFunction;
import java.util.regex.Pattern;
import java.util.stream.Stream;

/* Cung cấp «RoomSheetManagementData» trong phạm vi phòng · bảng tính. */
public final class RoomSheetManagementData {
    private static final Pattern TERM = Pattern.compile("([1-9][0-9]{0,2})(?: ?(THANG|NAM))?");
    private static final Pattern METER = Pattern.compile("[0-9]{1,9}(?:[.,][0-9]{1,3})?");
    private static final Pattern IDENTITY = Pattern.compile("[0-9]{9}|[0-9]{12}");
    static final String NOTICE = "Hợp đồng tạm từ Google Sheets. Chỉ dùng để quản lý phòng và lập hóa đơn. Hồ sơ này chưa được ký.";

    /* Khởi tạo «RoomSheetManagementData» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private RoomSheetManagementData() {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Columns». */
    public record Columns(@Min(0) @Max(59) Integer birthColumn, @Min(0) @Max(59) Integer identityColumn,
                          /* Trường «permanentAddressColumn» có ràng buộc «@Min», «@Max» khi được kiểm tra bằng Bean Validation. */
                          @Min(0) @Max(59) Integer permanentAddressColumn, @Min(0) @Max(59) Integer phoneColumn,
                          /* Trường «emailColumn» có ràng buộc «@Min», «@Max» khi được kiểm tra bằng Bean Validation. */
                          @Min(0) @Max(59) Integer emailColumn, @Min(0) @Max(59) Integer emergencyColumn,
                          /* Trường «termColumn» có ràng buộc «@Min», «@Max» khi được kiểm tra bằng Bean Validation. */
                          @Min(0) @Max(59) Integer termColumn, @Min(0) @Max(59) Integer electricityColumn,
                          /* Trường «waterColumn» có ràng buộc «@Min», «@Max» khi được kiểm tra bằng Bean Validation. */
                          @Min(0) @Max(59) Integer waterColumn, @Min(0) @Max(59) Integer meterDateColumn) {
        /*
         * Thao tác chính đi qua «Stream.of».
         * Trả về «Stream<Integer>».
         */
        Stream<Integer> indexes() {
            return Stream.of(birthColumn, identityColumn, permanentAddressColumn, phoneColumn, emailColumn,
                    emergencyColumn, termColumn, electricityColumn, waterColumn, meterDateColumn).filter(Objects::nonNull);
        }
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Person». */
    record Person(String name, LocalDate arrival, String end, String term, String phone, String identity,
                  String address, LocalDate birthDate, String email, String emergencyPhone,
                  BigDecimal electricity, BigDecimal water, LocalDate meterDate, boolean identityNeedsReview,
                  String issue) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Draft». */
    record Draft(Person primary, List<Person> companions, LocalDate end, BigDecimal electricity,
                 BigDecimal water, LocalDate meterDate) {
        /*
         * Thao tác chính đi qua «primary.arrival».
         * Trả về «LocalDate».
         * Điểm gọi trong mã gồm «RoomSheetSyncService.synchronize», «RoomSheetSyncService.plan», «RoomSheetSyncService.managementAvailable».
         */
        LocalDate start() { return primary.arrival(); }
    }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Result». */
    record Result(Draft draft, String issue) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Metadata». */
    public record Metadata(String tenantEmail, String emergencyPhone, BigDecimal electricityReading,
                           BigDecimal waterReading, LocalDate meterReadOn) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Export». */
    record Export(long contractId, RentalContractRequest details, LocalDate start, LocalDate end,
                  BigDecimal electricity, BigDecimal water) {
        /*
         * Thao tác chính đi qua «source.cells», «value», «cell.row», «mapping.tenantColumn», «names.isEmpty».
         * Đầu vào gồm «mapping» (Mapping), «input» (Read), «source» (Source).
         * Trả về «List<Cell>» với các giá trị trực tiếp như «null», «writes».
         * Điểm dừng trong thân hàm gồm «(target.size() != 1) → trả về sớm», «(existing.equalsIgnoreCase(text)) → bỏ qua lượt này», «(!sameValue(existing, text, column, dates, fieldsMapping, start)) → trả về sớm».
         */
        List<Cell> writes(Mapping mapping, Read input, Source source) {
            var names = source.cells().stream().filter(cell -> !value(input, mapping, cell.row(), mapping.tenantColumn()).isBlank()).toList();
            var target = names.isEmpty() ? source.cells() : names.stream().filter(cell -> {
                int row = cell.row();
                String name = value(input, mapping, row, mapping.tenantColumn());
                String arrival = value(input, mapping, row, mapping.arrivalColumn());
                return details.tenantName().strip().equalsIgnoreCase(name)
                        && (arrival.isBlank() || start.equals(RoomSheetData.date(arrival)));
            }).toList();
            if (target.size() != 1) return null;
            int row = target.get(0).row();
            var fields = new TreeMap<Integer, String>();
            put(fields, mapping.tenantColumn(), details.tenantName());
            put(fields, mapping.arrivalColumn(), start);
            put(fields, mapping.endColumn(), end);
            var dates = new HashSet<Integer>();
            dates.add(mapping.arrivalColumn());
            dates.add(mapping.endColumn());
            var fieldsMapping = mapping.management();
            if (fieldsMapping != null) {
                put(fields, fieldsMapping.birthColumn(), details.tenantBirthDate());
                put(fields, fieldsMapping.identityColumn(), details.tenantIdentity());
                put(fields, fieldsMapping.permanentAddressColumn(), details.tenantAddress());
                put(fields, fieldsMapping.phoneColumn(), details.tenantPhone());
                put(fields, fieldsMapping.emailColumn(), details.tenantEmail());
                put(fields, fieldsMapping.termColumn(), end);
                put(fields, fieldsMapping.electricityColumn(), decimalText(electricity));
                put(fields, fieldsMapping.waterColumn(), decimalText(water));
                if (fieldsMapping.electricityColumn() != null && electricity != null
                        || fieldsMapping.waterColumn() != null && water != null) {
                    put(fields, fieldsMapping.meterDateColumn(), start);
                }
                dates.add(fieldsMapping.termColumn());
                if (names.isEmpty() && Stream.of(fieldsMapping.birthColumn(), fieldsMapping.identityColumn(),
                        fieldsMapping.permanentAddressColumn(), fieldsMapping.phoneColumn(), fieldsMapping.emailColumn(),
                        fieldsMapping.emergencyColumn()).filter(Objects::nonNull)
                        .anyMatch(column -> !value(input, mapping, row, column).isBlank())) return null;
            }
            var writes = new ArrayList<Cell>();
            for (var field : fields.entrySet()) {
                int column = field.getKey();
                String text = field.getValue();
                String existing = value(input, mapping, row, column);
                if (existing.equalsIgnoreCase(text)) continue;
                if (existing.isBlank() || names.isEmpty() && dates.contains(column)) {
                    writes.add(new Cell(row, column, text));
                } else if (!sameValue(existing, text, column, dates, fieldsMapping, start)) {
                    return null;
                }
            }
            return writes;
        }
    }

    /*
     * Thao tác chính đi qua «mapping.phoneColumn», «RoomTenancyService.phoneDigits», «mapping.termColumn», «leaseEnd», «RoomSheetData.date».
     * Đầu vào gồm «existing» (String), «expected» (String), «column» (int), «dates» (Set<Integer>), «mapping» (Columns), «start» (LocalDate).
     * Trả về «boolean».
     * Điểm dừng trong thân hàm gồm «(Objects.equals(column, mapping.phoneColumn())) → trả về sớm», «(Objects.equals(column, mapping.termColumn())) → trả về sớm», «(Objects.equals(column, mapping.electricityColumn()) || Objects.equals(column, mapping.waterColumn())) → trả về sớm».
     */
    private static boolean sameValue(String existing, String expected, int column, Set<Integer> dates, Columns mapping, LocalDate start) {
        if (mapping != null) {
            if (Objects.equals(column, mapping.phoneColumn())) {
                return RoomTenancyService.phoneDigits(existing).equals(RoomTenancyService.phoneDigits(expected));
            }
            if (Objects.equals(column, mapping.termColumn())) {
                return Objects.equals(leaseEnd(start, "", existing), RoomSheetData.date(expected));
            }
            if (Objects.equals(column, mapping.electricityColumn()) || Objects.equals(column, mapping.waterColumn())) {
                return Objects.equals(meter(existing), meter(expected));
            }
            if (Objects.equals(column, mapping.birthColumn()) || Objects.equals(column, mapping.meterDateColumn())) {
                var date = RoomSheetData.date(expected);
                return date != null && date.equals(RoomSheetData.date(existing));
            }
        }
        return dates.contains(column) && Objects.equals(RoomSheetData.date(existing), RoomSheetData.date(expected));
    }

    /*
     * Thao tác chính đi qua «input.value», «mapping.headerRow».
     * Đầu vào gồm «input» (Read), «mapping» (Mapping), «row» (int), «column» (Integer).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomSheetManagementData.person».
     */
    private static String value(Read input, Mapping mapping, int row, Integer column) {
        return column == null ? "" : input.value(row, column, mapping.headerRow()).strip();
    }

    /*
     * Thao tác chính đi qua «value.toString», «fields.put».
     * Đầu vào gồm «fields» (Map<Integer, String>), «column» (Integer), «value» (Object).
     */
    private static void put(Map<Integer, String> fields, Integer column, Object value) {
        if (column != null && value != null && !value.toString().isBlank()) fields.put(column, value.toString().strip());
    }

    /*
     * Thao tác chính đi qua «value.stripTrailingZeros».
     * Đầu vào gồm «value» (BigDecimal).
     * Trả về «String».
     */
    private static String decimalText(BigDecimal value) {
        return value == null ? null : value.stripTrailingZeros().toPlainString();
    }

    /*
     * Thao tác chính đi qua «name.isBlank», «value», «columns.identityColumn», «id.isEmpty», «IDENTITY.matcher».
     * Đầu vào gồm «columns» (Columns), «name» · tên (String), «arrival» (String), «end» (String), «values» (IntFunction<String>).
     * Trả về «Person» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(columns == null || name.isBlank()) → trả về sớm».
     */
    static Person person(Columns columns, String name, String arrival, String end, IntFunction<String> values) {
        if (columns == null || name.isBlank()) return null;
        String id = value(columns.identityColumn(), values);
        boolean identityNeedsReview = !id.isEmpty() && !IDENTITY.matcher(id).matches();
        var phone = value(columns.phoneColumn(), values);
        var emergency = value(columns.emergencyColumn(), values);
        var address = value(columns.permanentAddressColumn(), values);
        var email = value(columns.emailColumn(), values);
        var birth = value(columns.birthColumn(), values);
        var readingDate = value(columns.meterDateColumn(), values);
        var electricity = value(columns.electricityColumn(), values);
        var water = value(columns.waterColumn(), values);
        String issue = name.length() < 2 || name.length() > 150 || name.codePoints().noneMatch(Character::isLetter)
                ? "Họ tên người thuê không hợp lệ."
                : !validPhone(phone) || !validPhone(emergency) ? "Số điện thoại người thuê hoặc người nhà chưa hợp lệ."
                : email.length() > 254 || !email.isEmpty() && !email.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+") ? "Email người thuê chưa hợp lệ."
                : address.length() > 300 ? "Địa chỉ thường trú vượt quá 300 ký tự."
                : !birth.isEmpty() && RoomSheetData.date(birth) == null ? "Ngày sinh chưa hợp lệ."
                : !readingDate.isEmpty() && RoomSheetData.date(readingDate) == null ? "Ngày ghi chỉ số chưa hợp lệ."
                : !electricity.isEmpty() && meter(electricity) == null || !water.isEmpty() && meter(water) == null
                ? "Chỉ số điện hoặc nước chưa hợp lệ." : null;
        return new Person(name, RoomSheetData.date(arrival), end, value(columns.termColumn(), values), nullable(phone),
                identityNeedsReview ? null : nullable(id), nullable(address), RoomSheetData.date(birth), nullable(email),
                nullable(emergency), meter(electricity), meter(water), RoomSheetData.date(readingDate), identityNeedsReview, issue);
    }

    /*
     * Thao tác chính đi qua «persons.isEmpty», «person.issue», «person.arrival», «persons.stream», «Comparator.comparing».
     * Đầu vào gồm «persons» (List<Person>).
     * Trả về «Result».
     * Điểm dừng trong thân hàm gồm «(persons.isEmpty()) → trả về sớm», «(person.issue() != null) → trả về sớm», «(person.arrival() == null || person.arrival().getYear() < 1900 || person.arrival().getYear() >= 9999) → trả về sớm».
     */
    static Result draft(List<Person> persons) {
        if (persons.isEmpty()) return new Result(null, "Cần họ tên người thuê để tạo hợp đồng tạm.");
        for (var person : persons) {
            if (person.issue() != null) return new Result(null, person.issue());
            if (person.arrival() == null || person.arrival().getYear() < 1900 || person.arrival().getYear() >= 9999) {
                return new Result(null, "Cần ngày đến hợp lệ của từng người thuê để tạo hợp đồng tạm.");
            }
        }
        var ordered = persons.stream().sorted(Comparator.comparing(Person::arrival)).toList();
        var primary = ordered.get(0);
        var end = leaseEnd(primary);
        if (end == null || end.isBefore(primary.arrival()) || end.getYear() > 9998) {
            return new Result(null, "Cần ngày hết hạn hoặc thời hạn hợp lệ của người thuê chính.");
        }
        if (ordered.stream().anyMatch(person -> person.arrival().isAfter(end))) {
            return new Result(null, "Ngày đến của người ở cùng nằm sau ngày hết hạn.");
        }
        var meters = persons.stream().filter(person -> person.electricity() != null || person.water() != null).toList();
        var electricity = commonMeter(meters.stream().map(Person::electricity));
        var water = commonMeter(meters.stream().map(Person::water));
        var dates = meters.stream().map(Person::meterDate).filter(Objects::nonNull).distinct().toList();
        if (dates.size() > 1 || meters.stream().anyMatch(person -> person.electricity() != null && electricity == null
                || person.water() != null && water == null)) {
            return new Result(null, "Các dòng cùng phòng có chỉ số điện nước hoặc ngày ghi khác nhau.");
        }
        var meterDate = meters.isEmpty() ? null : dates.isEmpty() ? RoomTenancyService.today() : dates.get(0);
        if (meterDate != null && (meterDate.isBefore(primary.arrival()) || meterDate.isAfter(RoomTenancyService.today()))) {
            return new Result(null, "Ngày ghi chỉ số cần từ ngày đến và không vượt quá hôm nay.");
        }
        var occupants = new ArrayList<Person>();
        for (var person : ordered) {
            if (occupants.stream().noneMatch(saved -> samePerson(saved, person))) occupants.add(person);
        }
        var draft = new Draft(primary, List.copyOf(occupants.subList(1, occupants.size())), end, electricity, water, meterDate);
        String warning = primary.identityNeedsReview()
                ? "Tạm bỏ qua số giấy tờ của người thuê chính. Nhập đủ 12 số CCCD hoặc 9 số CMND dưới dạng văn bản trên Sheet."
                : null;
        return new Result(draft, warning);
    }

    /*
     * Thao tác chính đi qua «first.identity», «second.identity», «first.name», «second.name», «first.phone».
     * Đầu vào gồm «first» (Person), «second» (Person).
     * Trả về «boolean».
     * Điểm dừng trong thân hàm gồm «(first.identity() != null && second.identity() != null) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomSheetManagementData.draft».
     */
    private static boolean samePerson(Person first, Person second) {
        if (first.identity() != null && second.identity() != null) return first.identity().equals(second.identity());
        return first.name().equalsIgnoreCase(second.name()) && Objects.equals(first.phone(), second.phone())
                && first.arrival().equals(second.arrival());
    }

    /*
     * Thao tác chính đi qua «leaseEnd», «person.arrival», «person.end», «person.term».
     * Đầu vào gồm «person» (Person).
     * Trả về «LocalDate».
     * Điểm gọi trong mã gồm «RoomSheetManagementData.sameValue», «RoomSheetManagementData.draft», «RoomSheetManagementData.leaseEnd».
     */
    private static LocalDate leaseEnd(Person person) {
        return leaseEnd(person.arrival(), person.end(), person.term());
    }

    /*
     * Thao tác chính đi qua «end.isBlank», «RoomSheetData.date», «term.isBlank», «TERM.matcher», «RoomSheetData.fold».
     * Đầu vào gồm «start» (LocalDate), «end» (String), «term» (String).
     * Trả về «LocalDate» với các giá trị trực tiếp như «null», «date».
     * Điểm dừng trong thân hàm gồm «(!end.isBlank()) → trả về sớm», «(term.isBlank()) → trả về sớm», «(date != null) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomSheetManagementData.sameValue», «RoomSheetManagementData.draft», «RoomSheetManagementData.leaseEnd».
     */
    private static LocalDate leaseEnd(LocalDate start, String end, String term) {
        if (!end.isBlank()) return RoomSheetData.date(end);
        if (term.isBlank()) return null;
        var date = RoomSheetData.date(term);
        if (date != null) return date;
        var match = TERM.matcher(RoomSheetData.fold(term));
        if (!match.matches()) return null;
        int amount = Integer.parseInt(match.group(1));
        return ("NAM".equals(match.group(2)) ? start.plusYears(amount) : start.plusMonths(amount)).minusDays(1);
    }

    /*
     * Thao tác chính đi qua «values.filter», «distinct.size», «distinct.get».
     * Đầu vào gồm «values» (Stream<BigDecimal>).
     * Trả về «BigDecimal».
     * Điểm gọi trong mã gồm «RoomSheetManagementData.draft».
     */
    private static BigDecimal commonMeter(Stream<BigDecimal> values) {
        var distinct = values.filter(Objects::nonNull).distinct().toList();
        return distinct.size() == 1 ? distinct.get(0) : null;
    }

    /*
     * Thao tác chính đi qua «METER.matcher», «text.replace».
     * Đầu vào gồm «text» (String).
     * Trả về «BigDecimal».
     * Điểm gọi trong mã gồm «RoomSheetManagementData.sameValue», «RoomSheetManagementData.person».
     */
    private static BigDecimal meter(String text) {
        return METER.matcher(text).matches() ? new BigDecimal(text.replace(',', '.')).stripTrailingZeros() : null;
    }

    /*
     * Thao tác chính đi qua «text.isEmpty», «text.length», «text.matches», «text.replaceAll».
     * Đầu vào gồm «text» (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RoomSheetManagementData.person».
     */
    private static boolean validPhone(String text) {
        return text.isEmpty() || text.length() <= 30 && text.matches("\\+?[0-9 ().-]+")
                && text.replaceAll("\\D", "").matches("[0-9]{8,15}");
    }

    /*
     * Thao tác chính đi qua «values.apply», «value.matches».
     * Đầu vào gồm «column» (Integer), «values» (IntFunction<String>).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(column == null) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomSheetManagementData.person».
     */
    private static String value(Integer column, IntFunction<String> values) {
        if (column == null) return "";
        String value = values.apply(column);
        return value.matches("[*–—-]+") ? "" : value;
    }

    /*
     * Thao tác chính đi qua «value.isEmpty».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomSheetManagementData.person».
     */
    private static String nullable(String value) {
        return value.isEmpty() ? null : value;
    }
}
