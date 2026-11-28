package org.hlrcs.payment.provider;

import java.util.Optional;

/**
 * Phase 2 extension contract for connecting landlord bank accounts via an external Bank Hub (e.g. SePay).
 * Not implemented with live bank connections in Phase 1.
 */
public interface BankConnectionProvider {

    record ConnectionStatus(String providerCode, String providerAccountId, String status, String message) {}

    String providerCode();

    Optional<ConnectionStatus> getConnectionStatus(Long bankAccountId);
}
