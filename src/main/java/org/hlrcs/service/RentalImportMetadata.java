package org.hlrcs.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** Local-file import metadata; also reads the same JSON shape in historical records. */
public record RentalImportMetadata(String tenantEmail,String emergencyPhone,BigDecimal electricityReading,
        BigDecimal waterReading,LocalDate meterReadOn,List<Contact> additionalContacts) {
    public record Contact(String name,String email,String emergencyPhone) {}
}
