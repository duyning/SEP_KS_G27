/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho ngân hàng.
 * Điểm đọc đầu tiên gồm «BankConnectionProvider», «ConnectionStatus», «providerCode», «getConnectionStatus».
 * BankConnectionProvider.java · F01611 · docs/modules/M02.md.
 */
package org.hlrcs.payment.provider;

import java.util.Optional;

/* Định nghĩa giao diện mà các thành phần xử lý ngân hàng dùng chung. */
/**
 * Phase 2 extension contract for connecting landlord bank accounts via an external Bank Hub (e.g. SePay).
 * Not implemented with live bank connections in Phase 1.
 */
public interface BankConnectionProvider {

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ConnectionStatus». */
    record ConnectionStatus(String providerCode, String providerAccountId, String status, String message) {}

    /*
     * Xử lý «providerCode» trong phạm vi ngân hàng.
     * Trả về «String».
     */
    String providerCode();

    /*
     * Đọc hoặc tra cứu «getConnectionStatus» trong phạm vi ngân hàng.
     * Đầu vào gồm «bankAccountId» (Long).
     * Trả về «Optional<ConnectionStatus>».
     */
    Optional<ConnectionStatus> getConnectionStatus(Long bankAccountId);
}
