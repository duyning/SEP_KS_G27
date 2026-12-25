/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho điện thoại · xác minh trong tầng repository.
 * Phụ thuộc nội bộ gồm «PhoneVerification.java».
 * Điểm đọc đầu tiên gồm «PhoneVerificationRepository».
 * PhoneVerificationRepository.java · F01657 · docs/modules/M04.md.
 */
package org.hlrcs.repository;
import org.hlrcs.entity.PhoneVerification;
import org.springframework.data.jpa.repository.JpaRepository;
/* Cổng truy cập dữ liệu điện thoại · xác minh qua Spring Data. */
public interface PhoneVerificationRepository extends JpaRepository<PhoneVerification, Integer> { }
