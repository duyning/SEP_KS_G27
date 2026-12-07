package org.hlrcs.service;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.service.sheets.GoogleSheetClient.Cell;

import java.nio.charset.StandardCharsets;
import java.security.NoSuchAlgorithmException;
import java.text.Normalizer;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.format.ResolverStyle;
import java.util.*;
import java.util.function.IntFunction;
import java.util.stream.Collectors;
import java.util.stream.Stream;

public final class RoomSheetData {
    private static final DateTimeFormatter VI_DATE = DateTimeFormatter.ofPattern("d/M/uuuu").withResolverStyle(ResolverStyle.STRICT);
    private static final DateTimeFormatter VI_DASH_DATE = DateTimeFormatter.ofPattern("d-M-uuuu").withResolverStyle(ResolverStyle.STRICT);
    static final String VACANT = "VACANT";
    static final String OCCUPIED = "OCCUPIED";

    private RoomSheetData() {}

    public record Mapping(@NotNull @Min(0) Integer tabId, @Min(1) @Max(50) int headerRow,
                          @NotNull @Min(0) @Max(59) Integer roomColumn,
                          @Min(0) @Max(59) Integer statusColumn, @Min(0) @Max(59) Integer tenantColumn,
                          @Min(0) @Max(59) Integer arrivalColumn, @Min(0) @Max(59) Integer endColumn,
                          @Min(0) @Max(59) Integer outputColumn, boolean blankMeansVacant,
                          @NotBlank @Size(max = 32) String vacantLabel, @NotBlank @Size(max = 32) String occupiedLabel,
                          @Valid RoomSheetManagementData.Columns management) {
        public Mapping(Integer tabId, int headerRow, Integer roomColumn, Integer statusColumn, Integer tenantColumn,
                       Integer arrivalColumn, Integer endColumn, Integer outputColumn, boolean blankMeansVacant,
                       String vacantLabel, String occupiedLabel) {
            this(tabId, headerRow, roomColumn, statusColumn, tenantColumn, arrivalColumn, endColumn, outputColumn,
                    blankMeansVacant, vacantLabel, occupiedLabel, null);
        }
        boolean inferred() {
            return statusColumn == null;
        }

        int writeColumn() {
            return inferred() ? outputColumn : statusColumn;
        }

        String writeValue(String status) {
            return VACANT.equals(status) ? vacantLabel.strip() : occupiedLabel.strip();
        }

        Set<Integer> columns() {
            return mappedIndexes().collect(Collectors.toCollection(TreeSet::new));
        }

        private Stream<Integer> mappedIndexes() {
            var status = Stream.of(roomColumn, statusColumn, tenantColumn, arrivalColumn, endColumn, outputColumn)
                    .filter(Objects::nonNull);
            return management == null ? status : Stream.concat(status, management.indexes());
        }

        void validate() {
            if (inferred() ? tenantColumn == null || outputColumn == null : outputColumn != null || tenantColumn != null && management == null) {
                throw new BadRequestException("Chọn cột trạng thái, hoặc chọn cột người thuê và một cột riêng để ghi trạng thái.");
            }
            if (endColumn != null && arrivalColumn == null) {
                throw new BadRequestException("Khi ánh xạ ngày kết thúc, hãy chọn cả cột ngày đến.");
            }
            if (management != null && (tenantColumn == null || arrivalColumn == null || endColumn == null && management.termColumn() == null)) {
                throw new BadRequestException("Để tạo hợp đồng tạm, ánh xạ họ tên, ngày đến và ngày hết hạn hoặc thời hạn hợp đồng.");
            }
            if (columns().size() != mappedIndexes().count()) {
                throw new BadRequestException("Mỗi trường cần một cột riêng.");
            }
            String vacant = fold(vacantLabel), occupied = fold(occupiedLabel);
            if (vacant.isBlank() || occupied.isBlank() || vacant.equals(occupied) || vacantLabel.strip().startsWith("=")
                    || occupiedLabel.strip().startsWith("=") || OCCUPIED.equals(builtIn(vacant)) || VACANT.equals(builtIn(occupied))) {
                throw new BadRequestException("Hai giá trị trạng thái phải khác nhau và đúng ý nghĩa.");
            }
        }
    }

    public record SavedMapping(Mapping mapping, Map<Integer, String> headers) {}
    public record Baseline(String sheetFingerprint, String localStatus, Long exportedContractId) {}
    record Source(String status, String fingerprint, LocalDate start, LocalDate end,
                  List<CellState> cells, String issue, RoomSheetManagementData.Result management) {}
    record CellState(int row, String value) {}
    record Read(Map<String, Source> sources, int rowsWithoutRoom, Map<Integer, List<String>> columns) {
        String value(int row, int column, int headerRow) {
            return cell(columns.get(column), row - headerRow + 1);
        }

        Read afterWrites(SavedMapping saved, String salt, List<Cell> writes) {
            if (writes.isEmpty()) return this;
            var updated = new HashMap<>(columns);
            var changed = new HashSet<Integer>();
            for (var write : writes) {
                int column = write.column();
                if (changed.add(column)) updated.put(column, new ArrayList<>(updated.get(column)));
                var values = updated.get(column);
                int index = write.row() - saved.mapping().headerRow() + 1;
                while (values.size() <= index) values.add("");
                values.set(index, write.value());
            }
            return read(saved, updated, salt);
        }
    }
    enum Direction { MATCHED, SHEET, NESTHUB, CONFLICT }

    static Direction direction(Baseline baseline, Source source, String local) {
        if (Objects.equals(source.status(), local)) return Direction.MATCHED;
        if (baseline == null) return Direction.SHEET;
        boolean fromSheet = !Objects.equals(baseline.sheetFingerprint(), source.fingerprint());
        boolean fromNestHub = !Objects.equals(baseline.localStatus(), local);
        if (fromSheet && fromNestHub) return Direction.CONFLICT;
        return fromSheet ? Direction.SHEET : Direction.NESTHUB;
    }

    static String cell(List<String> column, int row) {
        return row < column.size() ? column.get(row) : "";
    }

    static Read read(SavedMapping saved, Map<Integer, List<String>> columns, String salt) {
        var mapping = saved.mapping();
        saved.headers().forEach((index, title) -> {
            if (!title.equals(cell(columns.get(index), 0).strip())) {
                throw new BadRequestException("Tiêu đề cột đã thay đổi. Hãy kiểm tra bảng tính và thiết lập lại ánh xạ.");
            }
        });
        var groups = new LinkedHashMap<String, List<Row>>();
        int withoutRoom = 0;
        int length = columns.values().stream().mapToInt(List::size).max().orElse(0);
        for (int offset = 1; offset < length; offset++) {
            int index = offset;
            IntFunction<String> value = column -> cell(columns.get(column), index).strip();
            String room = RoomRules.numberKey(value.apply(mapping.roomColumn()));
            if (room.isBlank()) {
                if (mapping.columns().stream().anyMatch(column -> !value.apply(column).isBlank())) withoutRoom++;
                continue;
            }
            String tenant = optionalValue(mapping.tenantColumn(), value);
            String arrival = optionalValue(mapping.arrivalColumn(), value);
            String end = optionalValue(mapping.endColumn(), value);
            var row = new Row(mapping.headerRow() + offset - 1, tenant,
                    mapping.inferred() ? "" : value.apply(mapping.statusColumn()), arrival, end,
                    cell(columns.get(mapping.writeColumn()), index),
                    RoomSheetManagementData.person(mapping.management(), tenant, arrival, end, value));
            groups.computeIfAbsent(room, ignored -> new ArrayList<>()).add(row);
        }
        var result = new LinkedHashMap<String, Source>();
        groups.forEach((room, rows) -> result.put(room, source(rows, mapping, salt)));
        return new Read(result, withoutRoom, columns);
    }

    private record Row(int index, String tenant, String status, String arrival, String end, String output,
                       RoomSheetManagementData.Person person) {}

    private static Source source(List<Row> rows, Mapping mapping, String salt) {
        List<Row> occupants = rows;
        String state = null, issue = null;
        if (mapping.inferred()) {
            occupants = rows.stream().filter(row -> !row.tenant().isBlank()).toList();
            if (!occupants.isEmpty()) state = OCCUPIED;
            else if (mapping.blankMeansVacant()) state = VACANT;
            else issue = "Cột người thuê trống. Cần xác minh.";
        } else {
            var states = rows.stream().map(row -> status(row.status(), mapping)).collect(Collectors.toSet());
            if (!states.contains(null) && states.size() == 1) state = states.iterator().next();
            else issue = "Trạng thái trên trang tính thiếu, không hợp lệ hoặc các dòng không khớp.";
        }

        LocalDate start = null, end = null;
        if (OCCUPIED.equals(state) && mapping.endColumn() != null) {
            var starts = occupants.stream().map(row -> date(row.arrival())).distinct().toList();
            var ends = occupants.stream().map(row -> date(row.end())).distinct().toList();
            if (starts.size() == 1 && ends.size() == 1 && starts.get(0) != null && ends.get(0) != null
                    && !ends.get(0).isBefore(starts.get(0))) {
                start = starts.get(0);
                end = ends.get(0);
            }
        }
        // In inferred mode the status output column is separate from the roster evidence.
        var evidence = occupants.stream().map(row -> mapping.inferred()
                ? fold(row.tenant()) + "\u001f" + row.arrival() + "\u001f" + row.end()
                : row.arrival() + "\u001f" + row.end())
                .sorted().toList();
        String evidenceKey = "\u001e" + String.join("\u001e", evidence);
        String fingerprint = fingerprint(salt, Objects.toString(state, "") + evidenceKey);
        var cells = rows.stream().map(row -> new CellState(row.index(), row.output())).toList();
        var management = mapping.management() != null && OCCUPIED.equals(state)
                ? RoomSheetManagementData.draft(rows.stream().map(Row::person).filter(Objects::nonNull).toList()) : null;
        return new Source(state, fingerprint, start, end, cells, issue, management);
    }

    static String status(String value, Mapping mapping) {
        String text = fold(value);
        if (text.equals(fold(mapping.vacantLabel()))) return VACANT;
        if (text.equals(fold(mapping.occupiedLabel()))) return OCCUPIED;
        return builtIn(text);
    }

    private static String builtIn(String value) {
        return switch (value) {
            case "VACANT", "CON TRONG", "TRONG" -> VACANT;
            case "OCCUPIED", "DANG THUE", "DA CHO THUE", "DA CO NGUOI THUE", "CO NGUOI O", "DANG O", "HET PHONG" -> OCCUPIED;
            default -> null;
        };
    }

    static String fold(String value) {
        return Normalizer.normalize(value.strip().toUpperCase(Locale.ROOT), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "").replace('Đ', 'D').replaceAll("\\s+", " ");
    }

    private static String optionalValue(Integer column, IntFunction<String> value) {
        return column == null ? "" : value.apply(column);
    }

    static LocalDate date(String text) {
        for (var format : List.of(DateTimeFormatter.ISO_LOCAL_DATE, VI_DATE, VI_DASH_DATE)) {
            try {
                var value = LocalDate.parse(text, format);
                return value.getYear() >= 1 && value.getYear() <= 9999 ? value : null;
            } catch (DateTimeParseException ignored) {
                // Try the next supported date representation.
            }
        }
        return null;
    }

    private static String fingerprint(String salt, String value) {
        try {
            var mac = javax.crypto.Mac.getInstance("HmacSHA256");
            mac.init(new javax.crypto.spec.SecretKeySpec(salt.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException | java.security.InvalidKeyException impossible) {
            throw new IllegalStateException(impossible);
        }
    }
}
