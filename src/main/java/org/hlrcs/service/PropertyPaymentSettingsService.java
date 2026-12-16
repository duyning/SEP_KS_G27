package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.entity.BankAccount.Status;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PropertyPaymentSettingsService {

    private final AuthService auth;
    private final PropertyRepository properties;
    private final RoomRepository rooms;
    private final RoomTypeImageRepository roomTypeImages;
    private final BankAccountRepository bankAccounts;
    private final BankRepository banks;
    private final PropertyPaymentSettingRepository propertySettings;
    private final SepayConnectionRepository sepayConnections;
    private final PaymentAccountResolver resolver;
    private final PaymentAuditService audit;

    public record EffectiveAccountBrief(
            Long bankAccountId,
            BankAccount.SetupMethod setupMethod,
            String bankBin,
            String bankCode,
            String bankName,
            String bankShortName,
            String bankLogoUrl,
            String nickname,
            String accountHolder,
            String maskedAccountNumber,
            boolean defaultAccount,
            boolean sepaySupported
    ) {}

    public record PropertyPaymentItem(
            Integer propertyId,
            String propertyName,
            String address,
            String coverImageUrl,
            long roomCount,
            boolean useDefaultAccount,
            Long customBankAccountId,
            String resolutionStatus,
            String statusMessage,
            EffectiveAccountBrief effectiveAccount
    ) {}

    public record ActiveAccountOption(
            Long id,
            BankAccount.SetupMethod setupMethod,
            String bankBin,
            String bankCode,
            String bankShortName,
            String bankLogoUrl,
            String nickname,
            String accountHolder,
            String maskedAccountNumber,
            boolean defaultAccount,
            boolean sepaySupported
    ) {}

    public record OverviewResponse(
            List<PropertyPaymentItem> properties,
            List<ActiveAccountOption> activeAccounts,
            ActiveAccountOption defaultAccount
    ) {}

    public record UpdateSingleRequest(
            boolean useDefaultAccount,
            Long bankAccountId
    ) {}

    public record BulkUpdateRequest(
            List<Integer> propertyIds,
            boolean useDefaultAccount,
            Long bankAccountId
    ) {}

    @Transactional(readOnly = true)
    public OverviewResponse listForLandlord() {
        Integer landlordId = auth.getCurrentUser().getUserId();
        List<Property> myProperties = properties.findByOwner_UserIdOrderByPropertyIdAsc(landlordId);
        Map<Integer, PropertyPaymentSetting> settingMap = propertySettings.findByLandlordId(landlordId).stream()
                .collect(Collectors.toMap(PropertyPaymentSetting::getPropertyId, s -> s));

        List<BankAccount> active = bankAccounts.findByLandlordIdAndStatusOrderByDefaultAccountDescCreatedAtDesc(landlordId, Status.ACTIVE);
        List<String> activeBins = active.stream()
                .map(BankAccount::getBankBin)
                .filter(b -> b != null && !b.isBlank())
                .distinct()
                .toList();
        Map<String, Bank> bankMap = activeBins.isEmpty() ? Map.of()
                : banks.findAllById(activeBins).stream().collect(Collectors.toMap(Bank::getBin, b -> b));

        var sepayConn = sepayConnections.findById(landlordId).filter(SepayLinkService::linked).orElse(null);
        List<ActiveAccountOption> options = active.stream()
                .map(acc -> toOption(acc, acc.getBankBin() != null ? bankMap.get(acc.getBankBin()) : null, sepayConn))
                .toList();
        ActiveAccountOption defaultOpt = options.stream().filter(ActiveAccountOption::defaultAccount).findFirst().orElse(null);

        List<PropertyPaymentItem> items = new ArrayList<>();
        for (Property prop : myProperties) {
            PropertyPaymentSetting setting = settingMap.get(prop.getPropertyId());
            boolean useDefault = setting == null || setting.isUseDefaultAccount();
            Long customId = setting != null && !setting.isUseDefaultAccount() ? setting.getBankAccountId() : null;
            var resolved = resolver.resolveForProperty(prop.getPropertyId(), landlordId);
            long roomCount = rooms.countByProperty_PropertyId(prop.getPropertyId());
            String coverUrl = resolveCoverImage(prop.getPropertyId());
            EffectiveAccountBrief effective = resolved.isValid()
                    ? new EffectiveAccountBrief(
                            resolved.bankAccountId(),
                            resolved.effectiveSetupMethod(),
                            resolved.bankBin(),
                            resolved.bankCode(),
                            resolved.bankName(),
                            resolved.bankShortName(),
                            resolved.bankLogoUrl(),
                            resolved.nickname(),
                            resolved.accountHolder(),
                            resolved.maskedAccountNumber(),
                            resolved.defaultAccount(),
                            resolved.sepaySupported())
                    : null;
            items.add(new PropertyPaymentItem(
                    prop.getPropertyId(),
                    prop.getName(),
                    prop.getAddress(),
                    coverUrl,
                    roomCount,
                    useDefault,
                    customId,
                    resolved.status().name(),
                    resolved.message(),
                    effective
            ));
        }

        return new OverviewResponse(items, options, defaultOpt);
    }

    @Transactional(readOnly = true)
    public PropertyPaymentItem getSingleForLandlord(Integer propertyId) {
        Integer landlordId = auth.getCurrentUser().getUserId();
        properties.findById(propertyId)
                .filter(p -> p.getOwner().getUserId().equals(landlordId))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà trọ thuộc quyền quản lý của bạn."));
        return listForLandlord().properties().stream()
                .filter(item -> item.propertyId().equals(propertyId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà trọ thuộc quyền quản lý của bạn."));
    }

    @Transactional
    public PropertyPaymentItem updateSingle(Integer propertyId, UpdateSingleRequest req) {
        if (req == null) throw new BadRequestException("Thiếu cấu hình nhận tiền cho nhà trọ.");
        Integer landlordId = auth.getCurrentUser().getUserId();
        Property prop = properties.findById(propertyId)
                .filter(p -> p.getOwner().getUserId().equals(landlordId))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà trọ thuộc quyền quản lý của bạn."));

        BankAccount targetAcc = validateTargetAccount(landlordId, req.useDefaultAccount(), req.bankAccountId());
        Instant now = Instant.now();

        PropertyPaymentSetting setting = propertySettings.findByPropertyId(propertyId).orElseGet(() -> {
            var created = new PropertyPaymentSetting();
            created.setPropertyId(propertyId);
            created.setLandlordId(landlordId);
            created.setCreatedAt(now);
            return created;
        });
        setting.setLandlordId(landlordId);
        setting.setUseDefaultAccount(req.useDefaultAccount());
        setting.setBankAccountId(req.useDefaultAccount() ? null : targetAcc.getId());
        setting.setUpdatedAt(now);
        propertySettings.saveAndFlush(setting);

        audit.record(landlordId, landlordId, "PROPERTY_PAYMENT_UPDATED", "PROPERTY", String.valueOf(propertyId),
                req.useDefaultAccount()
                        ? String.format("Cập nhật nhà trọ %s dùng tài khoản mặc định", prop.getName())
                        : String.format("Gán tài khoản %s cho nhà trọ %s",
                                BankAccount.maskAccountNumber(targetAcc.getAccountNumber()), prop.getName()));

        return listForLandlord().properties().stream()
                .filter(item -> item.propertyId().equals(propertyId))
                .findFirst()
                .orElseThrow();
    }

    @Transactional
    public OverviewResponse updateBulk(BulkUpdateRequest req) {
        if (req == null || req.propertyIds() == null || req.propertyIds().isEmpty()) {
            throw new BadRequestException("Vui lòng chọn ít nhất một nhà trọ để gán tài khoản.");
        }
        Integer landlordId = auth.getCurrentUser().getUserId();
        BankAccount targetAcc = validateTargetAccount(landlordId, req.useDefaultAccount(), req.bankAccountId());

        List<Integer> distinctIds = req.propertyIds().stream().filter(Objects::nonNull).distinct().toList();
        Map<Integer, Property> ownedMap = properties.findByOwner_UserIdOrderByPropertyIdAsc(landlordId).stream()
                .collect(Collectors.toMap(Property::getPropertyId, p -> p));
        for (Integer pid : distinctIds) {
            if (!ownedMap.containsKey(pid)) {
                throw new AppException("Danh sách chứa nhà trọ không thuộc quyền quản lý của bạn.", HttpStatus.FORBIDDEN);
            }
        }

        Instant now = Instant.now();
        for (Integer pid : distinctIds) {
            PropertyPaymentSetting setting = propertySettings.findByPropertyId(pid).orElseGet(() -> {
                var created = new PropertyPaymentSetting();
                created.setPropertyId(pid);
                created.setLandlordId(landlordId);
                created.setCreatedAt(now);
                return created;
            });
            setting.setLandlordId(landlordId);
            setting.setUseDefaultAccount(req.useDefaultAccount());
            setting.setBankAccountId(req.useDefaultAccount() ? null : targetAcc.getId());
            setting.setUpdatedAt(now);
            propertySettings.save(setting);
        }
        propertySettings.flush();

        audit.record(landlordId, landlordId, "PROPERTY_PAYMENT_BULK_UPDATED", "PROPERTY_BULK",
                distinctIds.stream().map(String::valueOf).collect(Collectors.joining(",")),
                req.useDefaultAccount()
                        ? String.format("Gán hàng loạt %d nhà trọ dùng tài khoản mặc định", distinctIds.size())
                        : String.format("Gán hàng loạt tài khoản %s cho %d nhà trọ",
                                BankAccount.maskAccountNumber(targetAcc.getAccountNumber()), distinctIds.size()));

        return listForLandlord();
    }

    private BankAccount validateTargetAccount(Integer landlordId, boolean useDefault, Long bankAccountId) {
        if (useDefault) return null;
        if (bankAccountId == null) {
            throw new BadRequestException("Vui lòng chọn một tài khoản ngân hàng đang hoạt động.");
        }
        BankAccount acc = bankAccounts.findByIdAndLandlordId(bankAccountId, landlordId)
                .orElseThrow(() -> new AppException("Không thể gán tài khoản ngân hàng không thuộc quyền sở hữu của bạn.", HttpStatus.FORBIDDEN));
        if (!acc.isActive()) {
            throw new BadRequestException("Không thể gán tài khoản ngân hàng đã ngừng sử dụng.");
        }
        return acc;
    }

    private String resolveCoverImage(Integer propertyId) {
        try {
            return roomTypeImages.findFirstByRoomType_Property_PropertyIdOrderByImageIdAsc(propertyId)
                    .map(img -> "/api/properties/" + propertyId + "/room-types/" + img.getRoomType().getRoomTypeId() + "/images/" + img.getImageId())
                    .orElse(null);
        } catch (Exception ignored) {
            return null;
        }
    }

    private ActiveAccountOption toOption(BankAccount acc, Bank bank, SepayConnection sepayConn) {
        String bankCode = bank != null ? bank.getBankCode() : acc.getBankCode();
        String shortName = bank != null ? bank.getShortName()
                : (acc.getBankName() != null ? acc.getBankName()
                : (acc.isUploadedQr() ? "Ảnh mã QR nhận tiền" : acc.getBankBin()));
        boolean sepaySupported = sepayConn != null && !acc.isUploadedQr()
                && (acc.isSepaySupported() || SepayLinkService.matches(sepayConn, acc.getBankBin(), bankCode, acc.getAccountNumber()));
        return new ActiveAccountOption(
                acc.getId(),
                acc.effectiveSetupMethod(),
                acc.getBankBin(),
                bankCode,
                shortName,
                bank != null ? bank.getLogoUrl() : null,
                acc.getNickname(),
                acc.getAccountHolder(),
                BankAccount.maskAccountNumber(acc.getAccountNumber()),
                acc.isDefaultAccount(),
                sepaySupported
        );
    }
}
