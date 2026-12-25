/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho phòng · bảng tính.
 * Phụ thuộc nội bộ gồm «BadRequestException.java», «GoogleSheetClient.java», «RealtimeDeliveryTests.java».
 * Được tham chiếu từ «HostRoomSheetController.java», «RoomSheetManagementData.java», «RoomSheetSyncService.java», «RoomSheetSyncTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomSheetData», «Mapping», «inferred», «writeColumn», «writeValue», «columns», «mappedIndexes».
 * RoomSheetData.java · F01841 · docs/modules/M05.md.
 */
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

/* Cung cấp «RoomSheetData» trong phạm vi phòng · bảng tính. */
public final class RoomSheetData {
    private static final DateTimeFormatter VI_DATE = DateTimeFormatter.ofPattern("d/M/uuuu").withResolverStyle(ResolverStyle.STRICT);
    private static final DateTimeFormatter VI_DASH_DATE = DateTimeFormatter.ofPattern("d-M-uuuu").withResolverStyle(ResolverStyle.STRICT);
    static final String VACANT = "VACANT";
    static final String OCCUPIED = "OCCUPIED";

    /* Khởi tạo «RoomSheetData» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private RoomSheetData() {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Mapping». */
    public record Mapping(@NotNull @Min(0) Integer tabId, @Min(1) @Max(50) int headerRow,
                          /* Trường «roomColumn» có ràng buộc «@NotNull», «@Min», «@Max» khi được kiểm tra bằng Bean Validation. */
                          @NotNull @Min(0) @Max(59) Integer roomColumn,
                          /* Trường «statusColumn» có ràng buộc «@Min», «@Max» khi được kiểm tra bằng Bean Validation. */
                          @Min(0) @Max(59) Integer statusColumn, @Min(0) @Max(59) Integer tenantColumn,
                          /* Trường «arrivalColumn» có ràng buộc «@Min», «@Max» khi được kiểm tra bằng Bean Validation. */
                          @Min(0) @Max(59) Integer arrivalColumn, @Min(0) @Max(59) Integer endColumn,
                          /* Trường «outputColumn» có ràng buộc «@Min», «@Max» khi được kiểm tra bằng Bean Validation. */
                          @Min(0) @Max(59) Integer outputColumn, boolean blankMeansVacant,
                          /* Trường «vacantLabel» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
                          @NotBlank @Size(max = 32) String vacantLabel, @NotBlank @Size(max = 32) String occupiedLabel,
                          /* Trường «management» có ràng buộc «@Valid» khi được kiểm tra bằng Bean Validation. */
                          @Valid RoomSheetManagementData.Columns management) {
        /*
         * Khởi tạo «Mapping» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «tabId» (Integer), «headerRow» (int), «roomColumn» (Integer), «statusColumn» (Integer), «tenantColumn» (Integer), «arrivalColumn» (Integer), «endColumn» (Integer), «outputColumn» (Integer), «blankMeansVacant» (boolean), «vacantLabel» (String), «occupiedLabel» (String).
         * Thao tác chính đi qua «this».
         */
        public Mapping(Integer tabId, int headerRow, Integer roomColumn, Integer statusColumn, Integer tenantColumn,
                       Integer arrivalColumn, Integer endColumn, Integer outputColumn, boolean blankMeansVacant,
                       String vacantLabel, String occupiedLabel) {
            this(tabId, headerRow, roomColumn, statusColumn, tenantColumn, arrivalColumn, endColumn, outputColumn,
                    blankMeansVacant, vacantLabel, occupiedLabel, null);
        }
        /*
         * Xử lý «inferred» trong phạm vi «Mapping».
         * Trả về «boolean».
         * Điểm gọi trong mã gồm «Mapping.writeColumn», «Mapping.validate», «RoomSheetData.read».
         */
        boolean inferred() {
            return statusColumn == null;
        }

        /*
         * Thao tác chính đi qua «inferred».
         * Trả về «int».
         * Điểm gọi trong mã gồm «RoomSheetData.read», «RoomSheetSyncService.synchronize», «RoomSheetSyncService.addWrites».
         */
        int writeColumn() {
            return inferred() ? outputColumn : statusColumn;
        }

        /*
         * Thao tác chính đi qua «VACANT.equals», «vacantLabel.strip», «occupiedLabel.strip».
         * Đầu vào gồm «status» · trạng thái (String).
         * Trả về «String».
         * Điểm gọi trong mã gồm «RoomSheetSyncService.addWrites».
         */
        String writeValue(String status) {
            return VACANT.equals(status) ? vacantLabel.strip() : occupiedLabel.strip();
        }

        /*
         * Thao tác chính đi qua «mappedIndexes», «Collectors.toCollection».
         * Trả về «Set<Integer>».
         * Điểm gọi trong mã gồm «Mapping.validate», «RoomSheetData.read», «RoomSheetSyncService.read».
         */
        Set<Integer> columns() {
            return mappedIndexes().collect(Collectors.toCollection(TreeSet::new));
        }

        /*
         * Thao tác chính đi qua «Stream.of», «Stream.concat», «management.indexes».
         * Trả về «Stream<Integer>».
         * Điểm gọi trong mã gồm «Mapping.columns», «Mapping.validate».
         */
        private Stream<Integer> mappedIndexes() {
            var status = Stream.of(roomColumn, statusColumn, tenantColumn, arrivalColumn, endColumn, outputColumn)
                    .filter(Objects::nonNull);
            return management == null ? status : Stream.concat(status, management.indexes());
        }

        /*
         * Thao tác chính đi qua «inferred», «management.termColumn», «columns», «mappedIndexes», «fold».
         * Có nhánh phát sinh «BadRequestException».
         * Điểm dừng trong thân hàm gồm «(endColumn != null && arrivalColumn == null) → dừng bằng ngoại lệ», «(columns().size() != mappedIndexes().count()) → dừng bằng ngoại lệ».
         * Điểm gọi trong mã gồm «RoomSheetSyncService.saveHeaders».
         */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SavedMapping». */
    public record SavedMapping(Mapping mapping, Map<Integer, String> headers) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Baseline». */
    public record Baseline(String sheetFingerprint, String localStatus, Long exportedContractId) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Source». */
    record Source(String status, String fingerprint, LocalDate start, LocalDate end,
                  List<CellState> cells, String issue, RoomSheetManagementData.Result management) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «CellState». */
    record CellState(int row, String value) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Read». */
    record Read(Map<String, Source> sources, int rowsWithoutRoom, Map<Integer, List<String>> columns) {
        /*
         * Thao tác chính đi qua «cell», «columns.get».
         * Đầu vào gồm «row» (int), «column» (int), «headerRow» (int).
         * Trả về «String».
         */
        String value(int row, int column, int headerRow) {
            return cell(columns.get(column), row - headerRow + 1);
        }

        /*
         * Thao tác chính đi qua «writes.isEmpty», «write.column», «changed.add», «updated.put», «updated.get».
         * Đầu vào gồm «saved» (SavedMapping), «salt» (String), «writes» (List<Cell>).
         * Trả về «Read» với các giá trị trực tiếp như «this».
         * Điểm dừng trong thân hàm gồm «(writes.isEmpty()) → trả về sớm».
         */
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
    /* Tập giá trị được dùng cho «Direction» trong các phép so sánh hoặc chuyển trạng thái. */
    /* Direction · MATCHED — đã đối chiếu khớp · SHEET — phía bảng tính · NESTHUB — phía NestHub · CONFLICT — các nguồn dữ liệu mâu thuẫn. */
    enum Direction { MATCHED, SHEET, NESTHUB, CONFLICT }

    /*
     * Thao tác chính đi qua «source.status», «baseline.sheetFingerprint», «source.fingerprint», «baseline.localStatus».
     * Đầu vào gồm «baseline» (Baseline), «source» (Source), «local» (String).
     * Trả về «Direction» với các giá trị trực tiếp như «Direction.MATCHED», «Direction.SHEET», «Direction.CONFLICT».
     * Điểm dừng trong thân hàm gồm «(Objects.equals(source.status(), local)) → trả về sớm», «(baseline == null) → trả về sớm», «(fromSheet && fromNestHub) → trả về sớm».
     */
    static Direction direction(Baseline baseline, Source source, String local) {
        if (Objects.equals(source.status(), local)) return Direction.MATCHED;
        if (baseline == null) return Direction.SHEET;
        boolean fromSheet = !Objects.equals(baseline.sheetFingerprint(), source.fingerprint());
        boolean fromNestHub = !Objects.equals(baseline.localStatus(), local);
        if (fromSheet && fromNestHub) return Direction.CONFLICT;
        return fromSheet ? Direction.SHEET : Direction.NESTHUB;
    }

    /*
     * Thao tác chính đi qua «column.size», «column.get».
     * Đầu vào gồm «column» (List<String>), «row» (int).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomSheetData.read».
     */
    static String cell(List<String> column, int row) {
        return row < column.size() ? column.get(row) : "";
    }

    /*
     * Thao tác chính đi qua «saved.mapping», «saved.headers», «title.equals», «cell», «columns.get».
     * Đầu vào gồm «saved» (SavedMapping), «columns» (Map<Integer, List<String>>), «salt» (String).
     * Trả về «Read».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!title.equals(cell(columns.get(index), 0).strip())) → dừng bằng ngoại lệ».
     */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Row». */
    private record Row(int index, String tenant, String status, String arrival, String end, String output,
                       RoomSheetManagementData.Person person) {}

    /*
     * Thao tác chính đi qua «mapping.inferred», «rows.stream», «row.tenant», «occupants.isEmpty», «mapping.blankMeansVacant».
     * Đầu vào gồm «rows» (List<Row>), «mapping» (Mapping), «salt» (String).
     * Trả về «Source».
     * Điểm gọi trong mã gồm «RoomSheetData.read».
     */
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

    /*
     * Thao tác chính đi qua «fold», «text.equals», «mapping.vacantLabel», «mapping.occupiedLabel», «builtIn».
     * Đầu vào gồm «value» (String), «mapping» (Mapping).
     * Trả về «String» với các giá trị trực tiếp như «VACANT», «OCCUPIED».
     * Điểm dừng trong thân hàm gồm «(text.equals(fold(mapping.vacantLabel()))) → trả về sớm», «(text.equals(fold(mapping.occupiedLabel()))) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomSheetData.source».
     */
    static String status(String value, Mapping mapping) {
        String text = fold(value);
        if (text.equals(fold(mapping.vacantLabel()))) return VACANT;
        if (text.equals(fold(mapping.occupiedLabel()))) return OCCUPIED;
        return builtIn(text);
    }

    /*
     * Xử lý «builtIn» trong phạm vi phòng · bảng tính.
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomSheetData.status».
     */
    private static String builtIn(String value) {
        return switch (value) {
            case "VACANT", "CON TRONG", "TRONG" -> VACANT;
            case "OCCUPIED", "DANG THUE", "DA CHO THUE", "DA CO NGUOI THUE", "CO NGUOI O", "DANG O", "HET PHONG" -> OCCUPIED;
            default -> null;
        };
    }

    /*
     * Thao tác chính đi qua «Normalizer.normalize», «value.strip».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomSheetData.source», «RoomSheetData.status».
     */
    static String fold(String value) {
        return Normalizer.normalize(value.strip().toUpperCase(Locale.ROOT), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "").replace('Đ', 'D').replaceAll("\\s+", " ");
    }

    /*
     * Thao tác chính đi qua «value.apply».
     * Đầu vào gồm «column» (Integer), «value» (IntFunction<String>).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomSheetData.read».
     */
    private static String optionalValue(Integer column, IntFunction<String> value) {
        return column == null ? "" : value.apply(column);
    }

    /*
     * Thao tác chính đi qua «LocalDate.parse», «value.getYear».
     * Đầu vào gồm «text» (String).
     * Trả về «LocalDate» với các giá trị trực tiếp như «null».
     * Điểm gọi trong mã gồm «RoomSheetData.source».
     */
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

    /*
     * Thao tác chính đi qua «javax.crypto.Mac.getInstance», «mac.init», «salt.getBytes», «HexFormat.of», «mac.doFinal».
     * Đầu vào gồm «salt» (String), «value» (String).
     * Trả về «String».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm gọi trong mã gồm «RoomSheetData.source».
     */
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
