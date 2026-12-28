package org.hlrcs.service;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.hlrcs.exception.BadRequestException;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;
import java.math.BigDecimal;
import java.time.*;
import java.time.format.*;
import java.text.Normalizer;
import java.util.*;

/** Values-only XLSX boundary. Formulas, guessed phone digits and cross-house room IDs are never imported. */
@Component
public class RoomRosterWorkbook {
    public static final List<String> HEADERS=List.of("STT","Họ và tên","Ngày tháng năm sinh","Số CCCD","Địa chỉ thường trú","Ngày đến","thời hạn hd","email","Số điện thoại","Số điện thoại người nhà khi cần liên hệ","số điện hiện tại","số nước","Phòng ở","ngày ghi chỉ số");
    public record Issue(int row,String room,String message) {}
    public record Person(int row,String room,String name,LocalDate birth,String identity,String address,
                         LocalDate start,LocalDate end,String email,String phone,String emergency,
                         BigDecimal electricity,BigDecimal water,LocalDate meterDate) {}
    public record Parsed(List<Person> persons,List<Issue> issues) {}

    public Parsed parse(MultipartFile file){
        if(file==null||file.isEmpty()||file.getSize()>5L*1024*1024||!Objects.toString(file.getOriginalFilename(),"").toLowerCase(Locale.ROOT).endsWith(".xlsx"))
            throw new BadRequestException("Chọn file .xlsx không rỗng, tối đa 5 MB.");
        try(var book=new XSSFWorkbook(file.getInputStream())){
            if(book.getNumberOfSheets()!=1)throw new BadRequestException("File nhập cần có đúng một trang tính theo mẫu.");
            var sheet=book.getSheetAt(0);var header=sheet.getRow(0);
            for(int col=0;col<HEADERS.size();col++)if(header==null||!fold(HEADERS.get(col)).equals(fold(text(header.getCell(col),false))))
                throw new BadRequestException("Cột "+(col+1)+" cần là “"+HEADERS.get(col)+"”. Hãy tải lại file mẫu.");
            if(sheet.getLastRowNum()>2000)throw new BadRequestException("Mỗi file tối đa 2.000 dòng người thuê.");
            var persons=new ArrayList<Person>();var issues=new ArrayList<Issue>();
            for(int index=1;index<=sheet.getLastRowNum();index++){
                var row=sheet.getRow(index);if(row==null)continue;String room="";
                try{
                    room=text(row.getCell(12),false);
                    boolean empty=true;for(int col=1;col<14;col++)if(col!=12&&!text(row.getCell(col),false).isBlank()){empty=false;break;}
                    if(empty)continue; // Template rows only contain the configured room name.
                    if(room.isBlank())throw bad("Thiếu Phòng ở.");
                    String name=text(row.getCell(1),false),id=text(row.getCell(3),true),address=text(row.getCell(4),false);
                    if(name.length()<2||name.length()>150)throw bad("Họ và tên cần từ 2 đến 150 ký tự.");
                    if(!id.matches("[0-9]{9}|[0-9]{12}"))throw bad("CCCD cần đủ 12 số hoặc CMND 9 số, lưu dưới dạng văn bản.");
                    if(address.isBlank()||address.length()>300)throw bad("Cần địa chỉ thường trú, tối đa 300 ký tự.");
                    LocalDate birth=date(row.getCell(2),book.isDate1904(),false),start=date(row.getCell(5),book.isDate1904(),true);
                    if(birth!=null&&birth.isAfter(LocalDate.now(ContractRenewals.VN)))throw bad("Ngày sinh không được sau hôm nay.");
                    if(start.isAfter(LocalDate.now(ContractRenewals.VN)))throw bad("Ngày đến phải là hôm nay hoặc trước đó. Chỉ nhập người đang thuê phòng.");
                    LocalDate end=end(row.getCell(6),book.isDate1904(),start);
                    if(end.isBefore(start)||end.isBefore(LocalDate.now(ContractRenewals.VN)))throw bad("Thời hạn hợp đồng không hợp lệ hoặc đã hết hạn.");
                    String email=text(row.getCell(7),false).toLowerCase(Locale.ROOT);
                    if(email.length()>254||!BillingEmailService.isValidEmail(email))throw bad("Vui lòng nhập đúng địa chỉ email liên hệ của người thuê.");
                    String phone=phone(row.getCell(8),true),emergency=phone(row.getCell(9),false);
                    BigDecimal electricity=meter(row.getCell(10)),water=meter(row.getCell(11));
                    LocalDate meterDate=date(row.getCell(13),book.isDate1904(),electricity!=null||water!=null);
                    if(meterDate!=null&&(meterDate.isBefore(start)||meterDate.isAfter(LocalDate.now(ContractRenewals.VN))))throw bad("Ngày ghi chỉ số phải nằm trong khoảng từ ngày đến ở tới hôm nay.");
                    persons.add(new Person(index+1,room,name,birth,id,address,start,end,email,phone,emergency,electricity,water,meterDate));
                }catch(IllegalArgumentException error){issues.add(new Issue(index+1,room,error.getMessage()));}
            }
            return new Parsed(List.copyOf(persons),List.copyOf(issues));
        }catch(BadRequestException error){throw error;}catch(Exception error){throw new BadRequestException("Không đọc được file XLSX. Hãy dùng đúng file mẫu, không dùng file mã hóa hoặc công thức.");}
    }
    public byte[] template(List<String> roomNames){
        try(var book=new XSSFWorkbook();var bytes=new java.io.ByteArrayOutputStream()){
            var sheet=book.createSheet("Trang tính1");var header=sheet.createRow(0);header.setHeightInPoints(48);
            var font=book.createFont();font.setFontName("Arial");font.setFontHeightInPoints((short)10);
            var bold=book.createFont();bold.setFontName("Arial");bold.setFontHeightInPoints((short)10);bold.setBold(true);bold.setColor(IndexedColors.WHITE.getIndex());
            var heading=book.createCellStyle();heading.setFont(bold);heading.setWrapText(true);heading.setFillForegroundColor(IndexedColors.TEAL.getIndex());heading.setFillPattern(FillPatternType.SOLID_FOREGROUND);heading.setVerticalAlignment(VerticalAlignment.CENTER);
            var text=book.createCellStyle();text.setFont(font);text.setDataFormat(book.createDataFormat().getFormat("@"));
            var dates=book.createCellStyle();dates.setFont(font);dates.setDataFormat(book.createDataFormat().getFormat("dd/mm/yyyy"));
            for(int col=0;col<14;col++){var cell=header.createCell(col);cell.setCellValue(HEADERS.get(col));cell.setCellStyle(heading);sheet.setColumnWidth(col,(col==4?38:col==9?29:col==0?6:col==1?25:21)*256);}
            for(int index=0;index<roomNames.size();index++){
                var row=sheet.createRow(index+1);row.setHeightInPoints(24);
                for(int col=0;col<14;col++){var cell=row.createCell(col,CellType.BLANK);cell.setCellStyle(Set.of(2,5,13).contains(col)?dates:text);}
                row.getCell(12).setCellValue(roomNames.get(index));
            }
            sheet.createFreezePane(0,1);sheet.setAutoFilter(new CellRangeAddress(0,Math.max(1,roomNames.size()),0,13));book.write(bytes);return bytes.toByteArray();
        }catch(java.io.IOException error){throw new IllegalStateException("Không tạo được file mẫu.",error);}
    }
    static String fold(String value){return Normalizer.normalize(value.strip(),Normalizer.Form.NFD).replaceAll("\\p{M}","").replace('đ','d').replace('Đ','D').toUpperCase(Locale.ROOT).replaceAll("\\s+"," ");}
    static String alias(String value){return fold(value).replaceFirst("^PHONG\\s*","");}
    private static IllegalArgumentException bad(String message){return new IllegalArgumentException(message);}
    private static String text(Cell cell,boolean identifier){
        if(cell==null||cell.getCellType()==CellType.BLANK)return "";
        if(cell.getCellType()==CellType.FORMULA||cell.getCellType()==CellType.ERROR)throw bad("Không dùng công thức hoặc ô lỗi trong file nhập.");
        if(cell.getCellType()==CellType.NUMERIC){if(identifier)throw bad("SĐT/CCCD phải là ô văn bản để giữ số 0 đầu. Định dạng Text rồi nhập lại.");return BigDecimal.valueOf(cell.getNumericCellValue()).stripTrailingZeros().toPlainString();}
        if(cell.getCellType()!=CellType.STRING)throw bad("Giá trị ô không hợp lệ.");
        String value=cell.getStringCellValue().strip();if(value.length()>1000)throw bad("Nội dung ô quá dài.");return value;
    }
    private static String phone(Cell cell,boolean required){String value=text(cell,true);if(value.isBlank()){if(!required)return null;throw bad("Thiếu số điện thoại người thuê.");}try{String normalized=PhoneVerificationService.normalize(value);if(normalized.isBlank())throw bad("Số điện thoại chưa hợp lệ.");return normalized;}catch(Exception error){throw bad("Số điện thoại chưa hợp lệ.");}}
    private static BigDecimal meter(Cell cell){String value=text(cell,false);if(value.isBlank())return null;if(!value.matches("[0-9]{1,9}(?:[.,][0-9]{1,3})?"))throw bad("Chỉ số điện/nước phải không âm và tối đa 3 chữ số thập phân.");return new BigDecimal(value.replace(',','.')).stripTrailingZeros();}
    private static LocalDate date(Cell cell,boolean date1904,boolean required){
        if(cell==null||cell.getCellType()==CellType.BLANK||cell.getCellType()==CellType.STRING&&cell.getStringCellValue().isBlank()){
            if(required)throw bad("Thiếu ngày bắt buộc (Ngày đến hoặc ngày ghi chỉ số).");return null;}
        if(cell.getCellType()==CellType.NUMERIC){double value=cell.getNumericCellValue();if(!DateUtil.isValidExcelDate(value)||value<=0)throw bad("Ngày Excel không hợp lệ.");return DateUtil.getLocalDateTime(value,date1904).toLocalDate();}
        String value=text(cell,false);for(var format:List.of(DateTimeFormatter.ISO_LOCAL_DATE,DateTimeFormatter.ofPattern("d/M/uuuu").withResolverStyle(ResolverStyle.STRICT)))try{return LocalDate.parse(value,format);}catch(DateTimeParseException ignored){}
        throw bad("Ngày phải là ô ngày Excel, dd/mm/yyyy hoặc yyyy-mm-dd.");
    }
    private static LocalDate end(Cell cell,boolean date1904,LocalDate start){
        if(cell!=null&&cell.getCellType()==CellType.NUMERIC&&DateUtil.isCellDateFormatted(cell))return date(cell,date1904,true);
        String value=fold(text(cell,false));var match=java.util.regex.Pattern.compile("([1-9][0-9]{0,2})\\s*(THANG|NAM)?").matcher(value);
        if(match.matches()){int count=Integer.parseInt(match.group(1));int months="NAM".equals(match.group(2))?count*12:count;if(months>600)throw bad("Thời hạn hợp đồng tối đa 50 năm.");return start.plusMonths(months).minusDays(1);}
        return date(cell,date1904,true);
    }
}
