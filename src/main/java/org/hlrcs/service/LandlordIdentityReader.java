package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.HostApplication;
import org.hlrcs.repository.HostApplicationIdentityRepository;
import org.hlrcs.repository.HostApplicationRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class LandlordIdentityReader {
    private final HostApplicationRepository applications;
    private final HostApplicationIdentityRepository identities;

    public record Details(String landlordName, String landlordIdentity, String landlordAddress,
                          LocalDate landlordBirthDate, LocalDate landlordIdentityDate) {}

    Optional<Details> readApprovedIdentity(Integer ownerId) {
        return applications.findByUser_UserId(ownerId)
                .filter(application -> "APPROVED".equals(application.getStatus()))
                .map(HostApplication::getId)
                .flatMap(identities::findById)
                .flatMap(document -> CitizenIdentityQr.decode(document.getContent())
                        .or(() -> CitizenIdentityQr.decode(document.getBackContent())))
                .map(details -> new Details(details.name(), details.identity(), details.address(),
                        details.birthDate(), details.identityDate()));
    }
}
