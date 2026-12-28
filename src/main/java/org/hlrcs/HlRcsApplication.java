/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho «HlRcsApplication».
 * Phụ thuộc nội bộ gồm «LocalFrontend.java», «LocalMySql.java».
 * Điểm đọc đầu tiên gồm «HlRcsApplication», «main».
 * HlRcsApplication.java · F01326 · docs/modules/M04.md.
 */
package org.hlrcs;

import org.hlrcs.development.LocalFrontend;
import org.hlrcs.development.LocalMySql;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

/* Cung cấp «HlRcsApplication» trong phạm vi «HlRcsApplication». */
@SpringBootApplication
@EnableScheduling
public class HlRcsApplication {

    /*
     * Thao tác chính đi qua «application.addInitializers», «LocalMySql.ensureReady», «context.getEnvironment», «application.run», «Boolean.getBoolean».
     * Đầu vào gồm «args» (String[]).
     * Có nhánh phát sinh «IllegalStateException».
     */
    public static void main(String[] args) {
        var application = new SpringApplication(HlRcsApplication.class);
        application.addInitializers(context -> LocalMySql.ensureReady(context.getEnvironment()));
        var context = application.run(args);
        if (Boolean.getBoolean("hlrcs.frontend.enabled")) {
            try {
                LocalFrontend.start(context);
            } catch (Exception exception) {
                context.close();
                throw new IllegalStateException("Could not start the React frontend", exception);
            }
        }
    }

}
