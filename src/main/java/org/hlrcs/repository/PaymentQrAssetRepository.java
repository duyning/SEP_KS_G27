/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho thanh toán · mã QR · tệp trong tầng repository.
 * Phụ thuộc nội bộ gồm «PaymentQrAsset.java».
 * Được tham chiếu từ «PaymentQrAssetService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PaymentQrAssetRepository», «findByIdAndLandlordId».
 * PaymentQrAssetRepository.java · F01656 · docs/modules/M02.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.PaymentQrAsset;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/* Cổng truy cập dữ liệu thanh toán · mã QR · tệp qua Spring Data. */
public interface PaymentQrAssetRepository extends JpaRepository<PaymentQrAsset, String> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByIdAndLandlordId».
     * Đầu vào gồm «id» · định danh (String), «landlordId» (Integer).
     * Trả về «Optional<PaymentQrAsset>».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.readRecipient», «PaymentQrAssetService.requireOwnedAsset», «PaymentQrAssetService.deleteIfUnreferenced».
     */
    Optional<PaymentQrAsset> findByIdAndLandlordId(String id, Integer landlordId);
}
