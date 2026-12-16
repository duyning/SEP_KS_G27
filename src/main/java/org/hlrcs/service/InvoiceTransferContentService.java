package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.InvoicePaymentSnapshot;
import org.hlrcs.entity.Property;
import org.hlrcs.entity.PropertyBillingConfig.ReconciliationMode;
import org.hlrcs.entity.Room;
import org.hlrcs.entity.RoomBill;
import org.hlrcs.entity.RoomBill.InvoiceType;
import org.hlrcs.repository.BankAccountRepository;
import org.hlrcs.repository.PropertyRepository;
import org.hlrcs.repository.PropertyBillingConfigRepository;
import org.hlrcs.repository.RoomBillRepository;
import org.hlrcs.repository.RoomRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Objects;

/**
 * Shared deterministic generator for human-readable, VietQR-compatible bank transfer descriptions.
 *
 * Rules:
 * - Strictly ASCII uppercase without Vietnamese diacritics, emoji, line breaks, or redundant whitespace.
 * - Maximum 25 characters for VietQR compatibility across all Vietnamese banking apps.
 * - Preserves room identifier, invoice category, and billing period (single-month or multi-month range).
 * - Disambiguates duplicate room names across a landlord's properties and multiple bills of the same
 *   type/period on the same room.
 */
@Service
@RequiredArgsConstructor
public class InvoiceTransferContentService {

    public static final int MAX_VIETQR_CONTENT_LENGTH = 25;
    private static final DateTimeFormatter VN_DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter MM_YYYY = DateTimeFormatter.ofPattern("MM/yyyy");

    private final PropertyRepository properties;
    private final RoomRepository rooms;
    private final RoomBillRepository bills;
    private final PropertyBillingConfigRepository billingConfigs;
    private final org.hlrcs.repository.SepayConnectionRepository sepayConnections;
    private final BankAccountRepository bankAccounts;

    public record Input(
            Long invoiceId,
            String invoiceCode,
            Integer ownerId,
            Integer propertyId,
            String propertyName,
            Integer roomId,
            String roomName,
            InvoiceType invoiceType,
            LocalDate billingMonth,
            LocalDate billingPeriodStart,
            LocalDate billingPeriodEnd,
            boolean hasRent,
            boolean hasServices,
            boolean hasElectricity,
            boolean hasWater,
            boolean duplicateRoomNameAcrossProperties,
            boolean multipleSameTypeInPeriod
    ) {}

    public record TransferContentResult(
            String displayTransferDescription,
            String vietQrTransferContent,
            String billingPeriodLabel
    ) {}

    public String paymentMemo(RoomBill bill, InvoicePaymentSnapshot snapshot) {
        boolean webhook = bill.getPropertyId() != null && billingConfigs.findByPropertyId(bill.getPropertyId())
                .map(config -> config.getReconciliationMode() == ReconciliationMode.WEBHOOK).orElse(false);
        return paymentMemo(bill, snapshot, webhook || usesSepay(bill, snapshot));
    }

    String paymentMemo(RoomBill bill, InvoicePaymentSnapshot snapshot, boolean webhook) {
        webhook = webhook || usesSepay(bill, snapshot);
        String code = bill.getPaymentCode();
        if ((code == null || code.isBlank()) && snapshot != null) code = snapshot.getPaymentCode();
        String memo = snapshot == null ? "" : Objects.toString(snapshot.getTransferContent(), "").trim();
        if (memo.isBlank() || memo.contains("#") || memo.matches("^[A-Z]{2,4}[A-Z0-9]{6,}$")) {
            memo = generateForBill(bill).vietQrTransferContent();
        }
        if (memo.isBlank()) return Objects.toString(code, "");
        if (!webhook || code == null || code.isBlank()) return memo;

        // The bank webhook matches an exact payment code. Keep it first, and fit full description words in the rest.
        String normalized = normalizeAscii(memo);
        String stableCode = code.toUpperCase(Locale.ROOT);
        StringBuilder result = new StringBuilder(stableCode);
        for (String token : normalized.split(" ")) {
            if (token.isBlank() || token.equals(stableCode)) continue;
            if (result.length() + 1 + token.length() > MAX_VIETQR_CONTENT_LENGTH) break;
            result.append(' ').append(token);
        }
        return result.toString();
    }

    private boolean usesSepay(RoomBill bill, InvoicePaymentSnapshot snapshot) {
        var c=sepayConnections.findById(bill.getOwnerId()).orElse(null);
        var linkedBanks=bankAccounts.findByLandlordIdAndSepayAccountIdIsNotNull(bill.getOwnerId());
        return snapshot != null && SepayLinkService.matchesAny(c, linkedBanks, snapshot.getBankBin(), snapshot.getBankCode(), snapshot.getAccountNumber());
    }
    public TransferContentResult generateForBill(RoomBill bill) {
        if (bill == null) {
            return new TransferContentResult("", "", "");
        }
        String propertyName = null;
        if (bill.getPropertyId() != null) {
            propertyName = properties.findById(bill.getPropertyId()).map(Property::getName).orElse(null);
        }
        boolean hasRent = bill.getRentAmount() != null && bill.getRentAmount().signum() > 0;
        boolean hasServices = bill.getChargesJson() != null && !bill.getChargesJson().isBlank() && !"[]".equals(bill.getChargesJson().trim());
        boolean hasElec = bill.effectiveIncludesElectricity();
        boolean hasWater = bill.effectiveIncludesWater();
        boolean dupRoom = hasDuplicateRoomName(bill.getOwnerId(), bill.getPropertyId(), bill.getRoomNumber());
        boolean dupBillInPeriod = hasMultipleSameTypeInPeriod(bill);

        return generate(new Input(
                bill.getId(),
                bill.getId() != null ? BillingNotificationService.billCode(bill.getId()) : null,
                bill.getOwnerId(),
                bill.getPropertyId(),
                propertyName,
                bill.getRoomId(),
                bill.getRoomNumber(),
                bill.effectiveInvoiceType(),
                bill.getBillingMonth(),
                bill.getRentFrom(),
                bill.getRentThrough(),
                hasRent,
                hasServices,
                hasElec,
                hasWater,
                dupRoom,
                dupBillInPeriod
        ));
    }

    public TransferContentResult generateForDraftPreview(
            Integer ownerId,
            Integer propertyId,
            String propertyName,
            Integer roomId,
            String roomName,
            InvoiceType invoiceType,
            YearMonth billingMonth,
            LocalDate periodStart,
            LocalDate periodEnd,
            boolean hasRent,
            boolean hasServices) {
        boolean dupRoom = hasDuplicateRoomName(ownerId, propertyId, roomName);
        boolean isUtil = invoiceType == InvoiceType.UTILITIES;
        return generate(new Input(
                null,
                null,
                ownerId,
                propertyId,
                propertyName,
                roomId,
                roomName,
                invoiceType != null ? invoiceType : InvoiceType.RENT_AND_SERVICE,
                billingMonth != null ? billingMonth.atDay(1) : LocalDate.now().withDayOfMonth(1),
                periodStart,
                periodEnd,
                !isUtil && hasRent,
                !isUtil && hasServices,
                isUtil,
                isUtil,
                dupRoom,
                false
        ));
    }

    /**
     * Pure deterministic generator (testable without database state).
     */
    public TransferContentResult generate(Input in) {
        if (in == null) {
            return new TransferContentResult("", "", "");
        }
        InvoiceType type = in.invoiceType() != null ? in.invoiceType() : InvoiceType.RENT_AND_SERVICE;
        LocalDate baseMonthDate = in.billingMonth() != null
                ? in.billingMonth()
                : (in.billingPeriodStart() != null ? in.billingPeriodStart().withDayOfMonth(1) : LocalDate.now().withDayOfMonth(1));
        YearMonth primaryYm = YearMonth.from(baseMonthDate);

        YearMonth startYm = in.billingPeriodStart() != null ? YearMonth.from(in.billingPeriodStart()) : primaryYm;
        YearMonth endYm = in.billingPeriodEnd() != null ? YearMonth.from(in.billingPeriodEnd()) : startYm;
        boolean multiMonth = type != InvoiceType.UTILITIES
                && in.billingPeriodStart() != null
                && in.billingPeriodEnd() != null
                && isMultiMonthSpan(in.billingPeriodStart(), in.billingPeriodEnd());

        String periodToken = multiMonth
                ? formatMmYy(startYm) + " " + formatMmYy(endYm)
                : "T" + formatMmYy(primaryYm);
        String periodCompactToken = multiMonth
                ? formatMmYy(startYm) + "-" + formatMmYy(endYm)
                : "T" + formatMmYy(primaryYm);

        String billingPeriodLabel = formatHumanBillingPeriod(type, primaryYm, in.billingPeriodStart(), in.billingPeriodEnd(), multiMonth);

        String roomRaw = formatRoomToken(in.roomName());
        String propPrefix = in.duplicateRoomNameAcrossProperties()
                ? abbreviatePropertyCode(in.propertyName(), in.propertyId())
                : "";
        String invoiceSuffix = (in.multipleSameTypeInPeriod() && in.invoiceId() != null)
                ? " H" + (in.invoiceId() % 1000)
                : "";

        String typeFull;
        String typeShort;
        if (type == InvoiceType.UTILITIES) {
            typeFull = "DIEN NUOC";
            typeShort = "DN";
        } else if (multiMonth) {
            typeFull = "PHONG";
            typeShort = "P";
        } else if (!in.hasRent() && in.hasServices()) {
            typeFull = "DICH VU";
            typeShort = "DV";
        } else if (in.hasRent() && in.hasServices()) {
            typeFull = "PHONG DV";
            typeShort = "PDV";
        } else {
            typeFull = "TIEN PHONG";
            typeShort = "PHONG";
        }

        String roomWithProp = propPrefix.isBlank() ? roomRaw : (propPrefix + " " + roomRaw);

        // Build candidate transfer contents from most readable to controlled abbreviation,
        // ALWAYS preserving room identity + invoice type + full billing period within 25 chars.
        String chosen = fitWithinLimit(List.of(
                joinTokens(roomWithProp, typeFull, periodToken) + invoiceSuffix,
                joinTokens(roomWithProp, typeShort, periodToken) + invoiceSuffix,
                joinTokens(compactRoomToken(propPrefix, roomRaw), typeFull, periodToken) + invoiceSuffix,
                joinTokens(compactRoomToken(propPrefix, roomRaw), typeShort, periodToken) + invoiceSuffix,
                joinTokens(compactRoomToken(propPrefix, roomRaw), typeShort, periodCompactToken) + invoiceSuffix
        ), roomRaw, propPrefix, typeShort, periodCompactToken, invoiceSuffix);

        String qrSafe = normalizeAscii(chosen);
        if (qrSafe.length() > MAX_VIETQR_CONTENT_LENGTH) {
            qrSafe = qrSafe.substring(0, MAX_VIETQR_CONTENT_LENGTH).trim();
        }
        return new TransferContentResult(qrSafe, qrSafe, billingPeriodLabel);
    }

    private static String fitWithinLimit(
            List<String> candidates,
            String roomRaw,
            String propPrefix,
            String typeShort,
            String periodToken,
            String invoiceSuffix) {
        for (String c : candidates) {
            String normalized = normalizeAscii(c);
            if (!normalized.isBlank() && normalized.length() <= MAX_VIETQR_CONTENT_LENGTH) {
                return normalized;
            }
        }
        // Final controlled compression: preserve typeShort + periodToken + suffix completely,
        // and trim only the middle of an unusually long room name so the room number & period are never lost.
        String tail = normalizeAscii(joinTokens(typeShort, periodToken) + invoiceSuffix);
        int budget = MAX_VIETQR_CONTENT_LENGTH - tail.length() - 1;
        String baseRoom = normalizeAscii(propPrefix.isBlank() ? roomRaw : (propPrefix + roomRaw)).replace(" ", "");
        if (budget <= 2) {
            return tail.length() > MAX_VIETQR_CONTENT_LENGTH
                    ? tail.substring(tail.length() - MAX_VIETQR_CONTENT_LENGTH).trim()
                    : tail;
        }
        String compressedRoom;
        if (baseRoom.length() <= budget) {
            compressedRoom = baseRoom;
        } else if (budget >= 5) {
            // Keep prefix + trailing digits/identifier of room (e.g. "EX2510301" -> "E301" or "P...301")
            int keepRight = Math.min(4, budget - 2);
            int keepLeft = budget - keepRight;
            compressedRoom = baseRoom.substring(0, keepLeft) + baseRoom.substring(baseRoom.length() - keepRight);
        } else {
            compressedRoom = baseRoom.substring(baseRoom.length() - budget);
        }
        return normalizeAscii(compressedRoom + " " + tail);
    }

    private static String compactRoomToken(String propPrefix, String roomRaw) {
        String roomNoSpace = roomRaw.replace(" ", "");
        if (propPrefix.isBlank()) return roomNoSpace;
        return propPrefix + roomNoSpace;
    }

    private static String joinTokens(String... parts) {
        StringBuilder sb = new StringBuilder();
        for (String p : parts) {
            if (p == null || p.isBlank()) continue;
            if (!sb.isEmpty()) sb.append(' ');
            sb.append(p.trim());
        }
        return sb.toString();
    }

    public static String formatRoomToken(String rawRoomName) {
        if (rawRoomName == null || rawRoomName.isBlank()) return "PHONG";
        String norm = normalizeAscii(rawRoomName);
        if (norm.isBlank()) return "PHONG";
        // "PHONG 101" -> "P101", "P 101" / "P.101" -> "P101"
        if (norm.startsWith("PHONG ")) {
            String rest = norm.substring("PHONG ".length()).replace(" ", "");
            return rest.isBlank() ? "PHONG" : "P" + rest;
        }
        if (norm.startsWith("P ")) {
            String rest = norm.substring(2).replace(" ", "");
            return rest.isBlank() ? "PHONG" : "P" + rest;
        }
        if (norm.matches("\\d+[A-Z0-9]*")) {
            return "P" + norm;
        }
        return norm.replace(" ", "");
    }

    public static String abbreviatePropertyCode(String propertyName, Integer propertyId) {
        String norm = normalizeAscii(propertyName);
        if (!norm.isBlank()) {
            // Drop common generic prefixes like "NHA TRO", "CHUNG CU", "PHONG TRO" to keep meaningful initials
            String meaningful = norm
                    .replaceFirst("^(NHA TRO|PHONG TRO|KHU TRO|TOA NHA|CHUNG CU MINI|CHUNG CU)\\s+", "")
                    .trim();
            if (meaningful.isBlank()) meaningful = norm;
            String[] words = meaningful.split("\\s+");
            StringBuilder initials = new StringBuilder();
            for (String w : words) {
                if (!w.isBlank()) initials.append(w.charAt(0));
                if (initials.length() >= 3) break;
            }
            if (initials.length() >= 2) {
                return initials.toString();
            }
            if (meaningful.length() >= 2) {
                return meaningful.substring(0, Math.min(3, meaningful.length()));
            }
        }
        return propertyId != null ? "NT" + propertyId : "NT";
    }

    public static String formatHumanBillingPeriod(
            InvoiceType type,
            YearMonth primaryYm,
            LocalDate start,
            LocalDate end,
            boolean multiMonth) {
        if (type == InvoiceType.UTILITIES || !multiMonth) {
            return "Tháng " + primaryYm.format(MM_YYYY);
        }
        return start.format(VN_DATE) + " - " + end.format(VN_DATE);
    }

    public static boolean isMultiMonthSpan(LocalDate start, LocalDate end) {
        if (start == null || end == null || end.isBefore(start)) return false;
        long days = java.time.temporal.ChronoUnit.DAYS.between(start, end) + 1;
        return days > 45;
    }

    private static String formatMmYy(YearMonth ym) {
        return String.format("%02d%02d", ym.getMonthValue(), ym.getYear() % 100);
    }

    /**
     * Converts Vietnamese text to clean uppercase ASCII alphanumeric + single spaces.
     * Strips accents, đ/Đ -> D, emoji, control chars, newlines, and punctuation.
     */
    public static String normalizeAscii(String raw) {
        if (raw == null || raw.isBlank()) return "";
        String cleaned = Normalizer.normalize(raw, Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .replace('đ', 'd')
                .replace('Đ', 'D')
                .toUpperCase(Locale.ROOT)
                .replaceAll("[^A-Z0-9 ]", " ")
                .replaceAll("\\s+", " ")
                .trim();
        return cleaned;
    }

    private boolean hasDuplicateRoomName(Integer ownerId, Integer propertyId, String roomNumber) {
        if (ownerId == null || roomNumber == null || roomNumber.isBlank()) return false;
        String targetToken = formatRoomToken(roomNumber);
        List<Property> ownerProps = properties.findByOwner_UserIdOrderByPropertyIdAsc(ownerId);
        if (ownerProps.size() <= 1) return false;
        int matchedProps = 0;
        for (Property p : ownerProps) {
            List<Room> propRooms = rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc(
                    p.getPropertyId(), ownerId);
            boolean hasMatch = propRooms.stream()
                    .anyMatch(r -> targetToken.equals(formatRoomToken(r.getRoomNumber())));
            if (hasMatch) {
                matchedProps++;
                if (matchedProps > 1) return true;
            }
        }
        return false;
    }

    private boolean hasMultipleSameTypeInPeriod(RoomBill bill) {
        if (bill.getTenancyId() == null || bill.getBillingMonth() == null) return false;
        List<RoomBill> monthBills = bills.findByOwnerIdAndPropertyIdAndBillingMonthOrderByRoomNumberAscIdDesc(
                bill.getOwnerId(), bill.getPropertyId(), bill.getBillingMonth());
        long sameCount = monthBills.stream()
                .filter(b -> !b.isCancelled())
                .filter(b -> Objects.equals(b.getRoomId(), bill.getRoomId()))
                .filter(b -> b.effectiveInvoiceType() == bill.effectiveInvoiceType())
                .count();
        return sameCount > 1;
    }
}
