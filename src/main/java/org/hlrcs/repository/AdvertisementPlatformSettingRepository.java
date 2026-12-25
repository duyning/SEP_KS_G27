/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Repository cấu hình nền tảng nhận tiền quảng cáo SePay và chính sách kiểm duyệt / hoàn tiền.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.AdvertisementPlatformSetting;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdvertisementPlatformSettingRepository extends JpaRepository<AdvertisementPlatformSetting, Integer> {
}
