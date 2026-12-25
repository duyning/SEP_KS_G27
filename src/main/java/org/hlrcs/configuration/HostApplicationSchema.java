/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho chủ trọ.
 * Điểm đọc đầu tiên gồm «HostApplicationSchema», «relaxHostApplicationLegacyFields».
 * HostApplicationSchema.java · F01331 · docs/modules/M04.md.
 */
package org.hlrcs.configuration;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.*;
import javax.sql.DataSource;
/*
 * Cung cấp «HostApplicationSchema» trong phạm vi chủ trọ.
 * Spring đọc cấu hình này khi dựng application context.
 */
/** Preserve old data while relaxing fields removed from account-role applications. */
@Configuration
public class HostApplicationSchema {
 /*
  * Thao tác chính đi qua «source.getConnection», «c.getMetaData», «c.getCatalog», «columns.next», «columns.getInt».
  * Đầu vào gồm «source» (DataSource).
  * Trả về «ApplicationRunner».
  * Điểm dừng trong thân hàm gồm «(!….equalsIgnoreCase(c.getMetaData().getDatabaseProductName())) → trả về sớm».
  */
 @Bean ApplicationRunner relaxHostApplicationLegacyFields(DataSource source){return args->{
  try(var c=source.getConnection()){
   if(!"MySQL".equalsIgnoreCase(c.getMetaData().getDatabaseProductName()))return;
   for(String column:new String[]{"target_commune","expected_scale"}){
    try(var columns=c.getMetaData().getColumns(c.getCatalog(),null,"host_applications",column)){
     if(columns.next()&&columns.getInt("NULLABLE")==java.sql.DatabaseMetaData.columnNoNulls)
      try(var statement=c.createStatement()){statement.executeUpdate("ALTER TABLE host_applications MODIFY COLUMN "+column+" VARCHAR(100) NULL");}
    }
   }
  }
 };}
}
