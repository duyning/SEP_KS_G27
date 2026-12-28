/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho «NestHubBrandLogoRenderer».
 * Điểm đọc đầu tiên gồm «NestHubBrandLogoRenderer», «getLogoPngBytes», «renderLogoPng».
 * NestHubBrandLogoRenderer.java · F01795 · docs/modules/M04.md.
 */
package org.hlrcs.service;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.geom.Arc2D;
import java.awt.geom.Path2D;
import java.awt.geom.RoundRectangle2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;

/* Cung cấp «NestHubBrandLogoRenderer» trong phạm vi «NestHubBrandLogoRenderer». */
/**
 * Renders the official NestHub house-nest logo (matching frontend/src/components/brand/BrandIcon.jsx)
 * to crisp PNG bytes for inline MIME CID embedding in HTML emails.
 * Avoids emoji placeholders and avoids SVG compatibility issues across Gmail & Outlook.
 */
public final class NestHubBrandLogoRenderer {

    private static volatile byte[] cachedPngBytes;

    /* Khởi tạo «NestHubBrandLogoRenderer» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private NestHubBrandLogoRenderer() {}

    /*
     * Thao tác chính đi qua «renderLogoPng».
     * Trả về «byte[]» với các giá trị trực tiếp như «cached», «cachedPngBytes».
     * Điểm dừng trong thân hàm gồm «(cached != null && cached.length > 0) → trả về sớm».
     */
    public static byte[] getLogoPngBytes() {
        byte[] cached = cachedPngBytes;
        if (cached != null && cached.length > 0) {
            return cached;
        }
        synchronized (NestHubBrandLogoRenderer.class) {
            if (cachedPngBytes == null || cachedPngBytes.length == 0) {
                cachedPngBytes = renderLogoPng(96);
            }
            return cachedPngBytes;
        }
    }

    /*
     * Thao tác chính đi qua «img.createGraphics», «g.setRenderingHint», «g.setColor», «g.fill», «g.scale».
     * Đầu vào gồm «size» · kích thước (int).
     * Trả về «byte[]».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm gọi trong mã gồm «NestHubBrandLogoRenderer.getLogoPngBytes».
     */
    private static byte[] renderLogoPng(int size) {
        BufferedImage img = new BufferedImage(size, size, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = img.createGraphics();
        try {
            g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            g.setRenderingHint(RenderingHints.KEY_STROKE_CONTROL, RenderingHints.VALUE_STROKE_PURE);
            g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);

            // Rounded translucent badge surface matching NestHub teal brand identity
            float arc = size * 0.24f;
            g.setColor(new Color(255, 255, 255, 42));
            g.fill(new RoundRectangle2D.Float(2f, 2f, size - 4f, size - 4f, arc, arc));

            // Scale 48x48 viewBox from BrandIcon.jsx onto canvas
            double scale = size / 48.0;
            g.scale(scale, scale);

            g.setColor(Color.WHITE);
            g.setStroke(new BasicStroke(4.6f, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));

            // Outer house outline matching BrandIcon.jsx path
            Path2D.Double house = new Path2D.Double();
            house.moveTo(16.5, 40.0);
            house.lineTo(11.5, 40.0);
            house.quadTo(7.5, 40.0, 7.5, 36.0);
            house.lineTo(7.5, 21.2);
            house.quadTo(7.5, 19.0, 9.26, 17.69);
            house.lineTo(21.66, 8.43);
            house.quadTo(24.0, 6.7, 26.34, 8.43);
            house.lineTo(38.74, 17.69);
            house.quadTo(40.5, 19.0, 40.5, 21.2);
            house.lineTo(40.5, 36.0);
            house.quadTo(40.5, 40.0, 36.5, 40.0);
            house.lineTo(31.5, 40.0);
            g.draw(house);

            // Inner nest arch matching BrandIcon.jsx path
            Path2D.Double arch = new Path2D.Double();
            arch.moveTo(17.4, 33.2);
            arch.lineTo(17.4, 27.4);
            arch.append(new Arc2D.Double(17.4, 20.8, 13.2, 13.2, 180.0, -180.0, Arc2D.OPEN), true);
            arch.lineTo(30.6, 33.2);
            g.draw(arch);
        } finally {
            g.dispose();
        }

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            ImageIO.write(img, "png", baos);
            return baos.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Không thể tạo ảnh PNG logo NestHub.", ex);
        }
    }
}
