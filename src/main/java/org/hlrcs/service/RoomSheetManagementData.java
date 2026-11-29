package org.hlrcs.service;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.function.IntFunction;
import java.util.regex.Pattern;
import java.util.stream.Stream;

public final class RoomSheetManagementData {
    private static final Pattern TERM = Pattern.compile("([1-9][0-9]{0,2})(?: ?(THANG|NAM))?");
    private static final Pattern METER = Pattern.compile("[0-9]{1,9}(?:[.,][0-9]{1,3})?");
    static final String NOTICE = "Hợp đồng tạm từ Google Sheets. Chỉ dùng để quản lý phòng và lập hóa đơn. Hồ sơ này chưa được ký.";

    private RoomSheetManagementData() {}

    public record Columns(@Min(0) @Max(59) Integer birthColumn, @Min(0) @Max(59) Integer identityColumn,
                          @Min(0) @Max(59) Integer permanentAddressColumn, @Min(0) @Max(59) Integer phoneColumn,
                          @Min(0) @Max(59) Integer emailColumn, @Min(0) @Max(59) Integer emergencyColumn,
                          @Min(0) @Max(59) Integer termColumn, @Min(0) @Max(59) Integer electricityColumn,
                          @Min(0) @Max(59) Integer waterColumn, @Min(0) @Max(59) Integer meterDateColumn) {
        Stream<Integer> indexes() {
            return Stream.of(birthColumn, identityColumn, permanentAddressColumn, phoneColumn, emailColumn,
                    emergencyColumn, termColumn, electricityColumn, waterColumn, meterDateColumn).filter(Objects::nonNull);
        }
    }

    record Person(String name, LocalDate arrival, String end, String term, String phone, String identity,
                  String address, LocalDate birthDate, String email, String emergencyPhone,
                  BigDecimal electricity, BigDecimal water, LocalDate meterDate, String issue) {}
    record Draft(Person primary, List<Person> companions, LocalDate end, BigDecimal electricity,
                 BigDecimal water, LocalDate meterDate) {
        LocalDate start() { return primary.arrival(); }
    }
    record Result(Draft draft, String issue) {}

    public record Metadata(String tenantEmail, String emergencyPhone, BigDecimal electricityReading,
                           BigDecimal waterReading, LocalDate meterReadOn) {}

    static Person person(Columns columns, String name, String arrival, String end, IntFunction<String> values) {
        if (columns == null || name.isBlank()) return null;
        String id = value(columns.identityColumn(), values);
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
                : !id.isEmpty() && !id.matches("(?:[0-9]{9}|[0-9]{12})") ? "Số giấy tờ người thuê chưa hợp lệ."
                : !validPhone(phone) || !validPhone(emergency) ? "Số điện thoại người thuê hoặc người nhà chưa hợp lệ."
                : email.length() > 254 || !email.isEmpty() && !email.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+") ? "Email người thuê chưa hợp lệ."
                : address.length() > 300 ? "Địa chỉ thường trú vượt quá 300 ký tự."
                : !birth.isEmpty() && RoomSheetData.date(birth) == null ? "Ngày sinh chưa hợp lệ."
                : !readingDate.isEmpty() && RoomSheetData.date(readingDate) == null ? "Ngày ghi chỉ số chưa hợp lệ."
                : !electricity.isEmpty() && meter(electricity) == null || !water.isEmpty() && meter(water) == null
                ? "Chỉ số điện hoặc nước chưa hợp lệ." : null;
        return new Person(name, RoomSheetData.date(arrival), end, value(columns.termColumn(), values), nullable(phone),
                nullable(id), nullable(address), RoomSheetData.date(birth), nullable(email), nullable(emergency),
                meter(electricity), meter(water), RoomSheetData.date(readingDate), issue);
    }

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
        return new Result(new Draft(primary, List.copyOf(occupants.subList(1, occupants.size())), end, electricity, water, meterDate), null);
    }

    private static boolean samePerson(Person first, Person second) {
        if (first.identity() != null && second.identity() != null) return first.identity().equals(second.identity());
        return first.name().equalsIgnoreCase(second.name()) && Objects.equals(first.phone(), second.phone())
                && first.arrival().equals(second.arrival());
    }

    private static LocalDate leaseEnd(Person person) {
        if (!person.end().isBlank()) return RoomSheetData.date(person.end());
        if (person.term().isBlank()) return null;
        var date = RoomSheetData.date(person.term());
        if (date != null) return date;
        var match = TERM.matcher(RoomSheetData.fold(person.term()));
        if (!match.matches()) return null;
        int amount = Integer.parseInt(match.group(1));
        return ("NAM".equals(match.group(2)) ? person.arrival().plusYears(amount)
                : person.arrival().plusMonths(amount)).minusDays(1);
    }

    private static BigDecimal commonMeter(Stream<BigDecimal> values) {
        var distinct = values.filter(Objects::nonNull).distinct().toList();
        return distinct.size() == 1 ? distinct.get(0) : null;
    }

    private static BigDecimal meter(String text) {
        return METER.matcher(text).matches() ? new BigDecimal(text.replace(',', '.')).stripTrailingZeros() : null;
    }

    private static boolean validPhone(String text) {
        return text.isEmpty() || text.length() <= 30 && text.matches("\\+?[0-9 ().-]+")
                && text.replaceAll("\\D", "").matches("[0-9]{8,15}");
    }

    private static String value(Integer column, IntFunction<String> values) {
        if (column == null) return "";
        String value = values.apply(column);
        return value.matches("[*–—-]+") ? "" : value;
    }

    private static String nullable(String value) {
        return value.isEmpty() ? null : value;
    }
}
