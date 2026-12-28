package org.hlrcs.service;

import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import java.io.*;
import java.time.*;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class RoomRosterWorkbookTests {
    final RoomRosterWorkbook codec=new RoomRosterWorkbook();
    byte[] populated()throws Exception{
        try(var book=new XSSFWorkbook(new ByteArrayInputStream(codec.template(List.of("101"))));var out=new ByteArrayOutputStream()){
            var row=book.getSheetAt(0).getRow(1);row.getCell(1).setCellValue("Người thuê kiểm thử");row.getCell(3).setCellValue("001234567890");row.getCell(4).setCellValue("Địa chỉ kiểm thử");
            row.getCell(5).setCellValue(LocalDate.now(ContractRenewals.VN));row.getCell(6).setCellValue("1 năm");row.getCell(7).setCellValue("tenant@example.test");row.getCell(8).setCellValue("0912345678");book.write(out);return out.toByteArray();
        }
    }
    MockMultipartFile file(byte[] bytes){return new MockMultipartFile("file","people.xlsx","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",bytes);}
    @Test void exportedTemplateMatchesFourteenColumnsAndOnlyPrefillsRoomNames()throws Exception{
        byte[] bytes=codec.template(List.of("001","Phòng 102"));try(var book=new XSSFWorkbook(new ByteArrayInputStream(bytes))){
            var sheet=book.getSheetAt(0);assertEquals(1,book.getNumberOfSheets());
            for(int col=0;col<14;col++)assertEquals(RoomRosterWorkbook.HEADERS.get(col),sheet.getRow(0).getCell(col).getStringCellValue());
            assertEquals("001",sheet.getRow(1).getCell(12).getStringCellValue());assertEquals("Phòng 102",sheet.getRow(2).getCell(12).getStringCellValue());
            for(int row=1;row<=2;row++)for(int col=0;col<14;col++)if(col!=12)assertEquals(org.apache.poi.ss.usermodel.CellType.BLANK,sheet.getRow(row).getCell(col).getCellType());
            assertEquals("@",sheet.getRow(1).getCell(3).getCellStyle().getDataFormatString());
        }
        assertTrue(codec.parse(file(bytes)).persons().isEmpty());assertTrue(codec.parse(file(bytes)).issues().isEmpty());
    }
    @Test void excelDatesTextIdentifiersAndYearDurationArePreserved()throws Exception{
        var parsed=codec.parse(file(populated()));assertTrue(parsed.issues().isEmpty(),parsed.issues().toString());var p=parsed.persons().get(0);
        assertEquals("001234567890",p.identity());assertEquals("0912345678",p.phone());assertEquals(p.start().plusYears(1).minusDays(1),p.end());
    }
    @Test void numericIdentityCannotSilentlyLoseItsLeadingZero()throws Exception{
        try(var book=new XSSFWorkbook(new ByteArrayInputStream(populated()));var out=new ByteArrayOutputStream()){
            book.getSheetAt(0).getRow(1).getCell(3).setCellValue(1234567890d);book.write(out);var parsed=codec.parse(file(out.toByteArray()));
            assertEquals(1,parsed.issues().size());assertTrue(parsed.persons().isEmpty());assertTrue(parsed.issues().get(0).message().contains("văn bản"));
        }
    }
    @Test void formulasAreBlockedAndCurrentReadingsKeepTheirActualDate()throws Exception{
        try(var book=new XSSFWorkbook(new ByteArrayInputStream(populated()));var out=new ByteArrayOutputStream()){
            book.getSheetAt(0).getRow(1).getCell(1).setCellFormula("1+1");book.write(out);assertEquals(1,codec.parse(file(out.toByteArray())).issues().size());
        }
        try(var book=new XSSFWorkbook(new ByteArrayInputStream(populated()));var out=new ByteArrayOutputStream()){
            var row=book.getSheetAt(0).getRow(1);row.getCell(5).setCellValue(LocalDate.now(ContractRenewals.VN).minusDays(10));row.getCell(10).setCellValue(120d);row.getCell(13).setCellValue(LocalDate.now(ContractRenewals.VN));
            book.write(out);var parsed=codec.parse(file(out.toByteArray()));assertTrue(parsed.issues().isEmpty());assertNotEquals(parsed.persons().get(0).start(),parsed.persons().get(0).meterDate());
        }
    }
}
