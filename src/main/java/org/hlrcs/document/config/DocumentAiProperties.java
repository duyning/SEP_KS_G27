/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho tài liệu · AI · nhà trọ.
 * Được tham chiếu từ «DocumentAiServiceClient.java», «ContractPdfExportService.java», «DocumentProcessingOrchestrator.java», «DocumentImageQualityChecker.java», «LocalPrivateObjectStorage.java», «PropertyVerificationPrecheck.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocumentAiProperties», «Ai», «Hybrid», «ServiceConfig», «Quality», «Limits», «AsyncConfig».
 * DocumentAiProperties.java · F01410 · docs/modules/M03.md.
 */
package org.hlrcs.document.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;

/*
 * Cung cấp «DocumentAiProperties» trong phạm vi tài liệu · AI · nhà trọ.
 * Spring đọc cấu hình này khi dựng application context.
 */
@Configuration
@EnableAsync
@ConfigurationProperties(prefix = "document")
@Getter
@Setter
public class DocumentAiProperties {

    private Ai ai = new Ai();
    private Storage storage = new Storage();
    private Pdf pdf = new Pdf();

    /* Cung cấp «Ai» trong phạm vi AI. */
    @Getter
    @Setter
    public static class Ai {
        private Hybrid hybrid = new Hybrid();
        private ServiceConfig service = new ServiceConfig();
        private Quality quality = new Quality();
        private Limits limits = new Limits();
        private AsyncConfig async = new AsyncConfig();
    }

    /* Cung cấp «Hybrid» trong phạm vi «Hybrid». */
    @Getter
    @Setter
    public static class Hybrid {
        private boolean enabled = false;
    }

    /* Cung cấp «ServiceConfig» trong phạm vi dịch vụ. */
    @Getter
    @Setter
    public static class ServiceConfig {
        private String url = "http://127.0.0.1:8091";
        private String token = "";
        private int connectTimeoutMs = 5000;
        private int readTimeoutMs = 45000;
        private int maxRetries = 2;
    }

    /* Cung cấp «Quality» trong phạm vi «Quality». */
    @Getter
    @Setter
    public static class Quality {
        private int minWidth = 600;
        private int minHeight = 360;
        private double minBlurVariance = 60.0;
        private double maxGlareRatio = 0.12;
    }

    /* Cung cấp «Limits» trong phạm vi «Limits». */
    @Getter
    @Setter
    public static class Limits {
        private long maxFileBytes = 10L * 1024 * 1024;
        private int maxPages = 20;
    }

    /* Cung cấp «AsyncConfig» trong phạm vi «AsyncConfig». */
    @Getter
    @Setter
    public static class AsyncConfig {
        private int corePoolSize = 2;
        private int maxPoolSize = 4;
    }

    /* Cung cấp «Storage» trong phạm vi «Storage». */
    @Getter
    @Setter
    public static class Storage {
        private String provider = "local";
        private String localRoot = "./storage/private-documents";
        private S3 s3 = new S3();
    }

    /* Cung cấp «S3» trong phạm vi «S3». */
    @Getter
    @Setter
    public static class S3 {
        private String endpoint = "";
        private String bucket = "nesthub-private-documents";
        private String accessKey = "";
        private String secretKey = "";
        private String region = "ap-southeast-1";
    }

    /* Cung cấp «Pdf» trong phạm vi «Pdf». */
    @Getter
    @Setter
    public static class Pdf {
        private String libreofficePath = "";
        private int conversionTimeoutSeconds = 30;
    }

    /*
     * Thao tác chính đi qua «executor.setCorePoolSize», «ai.getAsync», «executor.setMaxPoolSize», «executor.setQueueCapacity», «executor.setThreadNamePrefix».
     * Trả về «Executor» với các giá trị trực tiếp như «executor».
     */
    @Bean(name = "documentAiExecutor")
    public Executor documentAiExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(Math.max(1, ai.getAsync().getCorePoolSize()));
        executor.setMaxPoolSize(Math.max(2, ai.getAsync().getMaxPoolSize()));
        executor.setQueueCapacity(100);
        executor.setThreadNamePrefix("doc-ai-");
        executor.initialize();
        return executor;
    }
}
