package org.hlrcs.service;

import org.hlrcs.entity.HostApplication;
import org.hlrcs.entity.LandlordIdentityScan;
import org.hlrcs.repository.*;
import org.junit.jupiter.api.Test;

import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class LandlordIdentityReaderTests {
    private final HostApplicationRepository applications = mock();
    private final HostApplicationIdentityRepository identities = mock();
    private final LandlordIdentityScanRepository scans = mock();
    private final LandlordIdentityReader reader = new LandlordIdentityReader(applications, identities,
            mock(PropertyRegistrationRepository.class), mock(PropertyDocumentRepository.class), scans);

    @Test
    void oneSuccessfulVisionCallServesConcurrentOpensAndLaterReadsButNotANewFront() throws Exception {
        var application = new HostApplication();
        application.setId(7);
        application.setStatus("APPROVED");
        when(applications.findByUser_UserId(42)).thenReturn(Optional.of(application));
        when(identities.findFrontByApplicationId(7)).thenReturn(Optional.of(
                new HostApplicationIdentityRepository.FrontImage("image/png", new byte[]{1})));
        var cache = new ConcurrentHashMap<Integer, LandlordIdentityScan>();
        when(scans.findById(42)).thenAnswer(call -> Optional.ofNullable(cache.get(42)));
        when(scans.save(any())).thenAnswer(call -> {
            LandlordIdentityScan saved = call.getArgument(0);
            cache.put(saved.getOwnerId(), saved);
            return saved;
        });
        assertNull(reader.readApprovedIdentity(42, images -> null));
        assertThrows(IllegalStateException.class, () -> reader.readApprovedIdentity(42, images -> {
            throw new IllegalStateException("Provider unavailable");
        }));
        verify(scans, never()).save(any());
        var details = LandlordIdentityReader.Details.fromScan(Map.of("identity", "000000000001",
                "name", "Nguyễn Văn Mẫu", "address", "Địa chỉ kiểm thử", "birthDate", "1990-02-01"));
        var calls = new AtomicInteger();
        var pool = Executors.newFixedThreadPool(2);
        try {
            java.util.concurrent.Callable<LandlordIdentityReader.Details> open =
                    () -> reader.readApprovedIdentity(42, images -> {
                        calls.incrementAndGet();
                        return details;
                    });
            var first = pool.submit(open);
            var second = pool.submit(open);
            assertEquals(details, first.get(5, TimeUnit.SECONDS));
            assertEquals(details, second.get(5, TimeUnit.SECONDS));
            assertEquals(1, calls.get());
            assertEquals(details, reader.readApprovedIdentity(42, null));
        } finally {
            pool.shutdownNow();
        }
        when(identities.findFrontByApplicationId(7)).thenReturn(Optional.of(
                new HostApplicationIdentityRepository.FrontImage("image/png", new byte[]{2})));
        assertNull(reader.readApprovedIdentity(42, images -> null));
        assertNull(reader.readApprovedIdentity(42, null));
    }
}
