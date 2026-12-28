/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho đặt cọc trong tầng repository.
 * Điểm đọc đầu tiên gồm «DepositTransactionLogRepository».
 * DepositTransactionLogRepository.java · F01637 · docs/modules/M02.md.
 */
package org.hlrcs.repository;
/* Cổng truy cập dữ liệu đặt cọc qua Spring Data. */
public interface DepositTransactionLogRepository extends org.springframework.data.jpa.repository.JpaRepository<org.hlrcs.entity.DepositTransactionLog,String>{}
