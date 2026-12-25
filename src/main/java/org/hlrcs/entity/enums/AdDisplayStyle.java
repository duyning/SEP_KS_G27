/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Quy định cấp độ hiển thị trực quan của thẻ quảng cáo dịch vụ theo cấu hình gói do Admin quản lý:
 *   - GOLD    : Gói Cao cấp (viền vàng #F59E0B, huy hiệu Crown "Tài trợ · Cao cấp")
 *   - PURPLE  : Gói Nổi bật (viền tím #9333EA, huy hiệu Star "Tài trợ · Nổi bật")
 *   - TEAL    : Gói Cơ bản (viền xanh teal #0D9488, huy hiệu Megaphone "Tài trợ · Cơ bản")
 *   - DEFAULT : Dịch vụ thông thường (không gắn huy hiệu tài trợ)
 */
package org.hlrcs.entity.enums;

public enum AdDisplayStyle {
    GOLD,
    PURPLE,
    TEAL,
    DEFAULT
}
