package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.document.client.DocumentAiServiceClient;
import org.hlrcs.document.client.DocumentAiServiceClient.MultipartPart;
import org.hlrcs.document.config.DocumentAiProperties;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;

import java.net.URI;
import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;

@Component
@RequiredArgsConstructor
class PropertyVerificationPrecheck {
    private static final Pattern ID_NUMBER = Pattern.compile("(?<!\\p{N})(\\d{12})(?!\\p{N})");
    private static final Pattern BUSINESS_NUMBER = Pattern.compile(
            "(?iu)(?:mã số hộ kinh doanh|mã số doanh nghiệp|mã số đăng ký hộ kinh doanh)\\s*[:：]?\\s*([0-9][0-9A-Z.-]{6,23})(?![0-9A-Z.-])");
    private static final Pattern FIRE_NUMBER = Pattern.compile("(?imu)^\\s*số\\s*[:：]\\s*([\\p{L}\\p{N}][\\p{L}\\p{N}/.\\-]{2,39})(?=\\s|$)");

    record File(String contentType, byte[] bytes) {}
    record Identifiers(String identityNumber, String businessNumber, String fireSafetyNumber) {}

    private final DocumentAiServiceClient documentAi;
    private final DocumentAiProperties settings;

    boolean available() {
        if (!documentAi.isHybridEnabled()) return false;
        try {
            var endpoint = URI.create(settings.getAi().getService().getUrl());
            return endpoint.getHost() != null && endpoint.getRawUserInfo() == null
                    && ("http".equals(endpoint.getScheme()) || "https".equals(endpoint.getScheme()))
                    && Set.of("127.0.0.1", "::1", "[::1]", "localhost").contains(endpoint.getHost().toLowerCase(Locale.ROOT));
        } catch (IllegalArgumentException invalidUrl) {
            return false;
        }
    }

    Optional<Identifiers> check(String applicantName, String propertyName, String address,
                                File identity, File identityBack, File business, File fireSafety) {
        if (!available()) return Optional.empty();
        String idText = read(identity);
        var id = unique(ID_NUMBER, idText);
        if (id.isEmpty() || !contains(idText, "căn cước") || !contains(idText, applicantName)) return Optional.empty();
        var qr = CitizenIdentityQr.decode(identityBack == null ? identity.bytes() : identityBack.bytes());
        if (qr.isEmpty() || !id.get().equals(qr.get().identity()) || !matches(applicantName, qr.get().name())) return Optional.empty();

        String businessText = read(business);
        var businessNumber = unique(BUSINESS_NUMBER, businessText);
        if (businessNumber.isEmpty()
                || !(contains(businessText, "đăng ký hộ kinh doanh") || contains(businessText, "đăng ký doanh nghiệp"))
                || !contains(businessText, applicantName) || !contains(businessText, propertyName)
                || !contains(businessText, address)) return Optional.empty();

        String fireText = read(fireSafety);
        var fireNumber = unique(FIRE_NUMBER, fireText);
        if (fireNumber.isEmpty() || !contains(fireText, "phòng cháy") || !contains(fireText, "nghiệm thu")
                || !contains(fireText, address)) return Optional.empty();

        return Optional.of(new Identifiers(id.get(), businessNumber.get(), fireNumber.get()));
    }

    private String read(File file) {
        String filename = "application/pdf".equals(file.contentType()) ? "document.pdf" : "image";
        JsonNode result = documentAi.analyzeContract(
                List.of(new MultipartPart("files", filename, file.contentType(), file.bytes())), false).orElse(null);
        if (result == null || !result.path("pages").isArray() || result.path("pages").isEmpty()) return "";
        var text = new StringBuilder();
        for (var page : result.path("pages")) {
            var lines = page.path("lines");
            if (!page.path("quality").path("usableForOcr").asBoolean(false) || !lines.isArray() || lines.isEmpty()) return "";
            for (var line : lines) {
                String value = line.path("text").asText("");
                double confidence = line.path("confidence").asDouble(0);
                if (value.isBlank() || !Double.isFinite(confidence) || confidence < 0.93 || confidence > 1) return "";
                text.append(value).append('\n');
            }
        }
        return Normalizer.normalize(text, Normalizer.Form.NFC);
    }

    private static Optional<String> unique(Pattern pattern, String text) {
        var values = pattern.matcher(text).results().map(match -> match.group(1).toUpperCase(Locale.ROOT)).distinct().limit(2).toList();
        return values.size() == 1 ? Optional.of(values.get(0)) : Optional.empty();
    }

    private static boolean contains(String text, String value) {
        String expected = canonical(value);
        return !expected.isEmpty() && (" " + canonical(text) + " ").contains(" " + expected + " ");
    }

    static boolean matches(String expected, String received) {
        String normalized = canonical(expected);
        return !normalized.isEmpty() && normalized.equals(canonical(received));
    }

    private static String canonical(String value) {
        return value == null ? "" : Normalizer.normalize(value, Normalizer.Form.NFC)
                .toLowerCase(Locale.ROOT).replaceAll("[^\\p{L}\\p{N}]+", " ").strip();
    }
}
