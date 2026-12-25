/*
 * Module Hợp đồng, thuê phòng và định danh · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý hợp đồng.
 * Phụ thuộc nội bộ gồm «auth-input.tsx», «inline-error.tsx», «primary-button.tsx», «tokens.ts», «animated-pressable.tsx», «motion.ts», «rental-contracts.ts».
 * Được tham chiếu từ «contract-create.tsx», «contract-sign.tsx», «contract.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ContractInviteSheet», «ContractInviteSheetContent», «handleShareLink», «ContractOwnerSignSheet», «ContractOwnerSignSheetContent», «ContractTocSheet», «ContractMenuSheet».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * contract-sheets.tsx · F01046 · docs/modules/M03.md.
 */
import {subscribeUiClock,stopUiClock} from '@/services/ui-clock';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { InlineError } from '@/components/auth/inline-error';
import { AuthInput } from '@/components/auth/auth-input';
import { PrimaryButton } from '@/components/auth/primary-button';
import { authColors as c, authRadius, authSpacing } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { useReducedMotionPreference } from '@/constants/motion';
import {
  contractManagementMeta,
  contractTitle,
  evaluateSignatureProgress,
  formatContractIsoDate,
  formatSigningTimestamp,
  isInvitationExpired,
  type ActiveSigningInvitation,
  type ContractTocItem,
  type RentalContractRecord,
} from '@/services/rental-contracts';

/* -------------------------------------------------------------------------- */
/* 1. Invite Tenant to Sign Confirmation Sheet (POST /{id}/signing-link)      */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible || !contract».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function ContractInviteSheet({
  visible,
  contract,
  invitation,
  busy,
  error,
  onClose,
  onCreateInvite,
}: {
  visible: boolean;
  contract: RentalContractRecord | null;
  invitation: ActiveSigningInvitation | null;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onCreateInvite: (email?: string) => void;
}) {
  if (!visible || !contract) return null;
  return (
    <ContractInviteSheetContent
      key={contract.id}
      contract={contract}
      invitation={invitation}
      busy={busy}
      error={error}
      /* onClose của ContractInviteSheetContent chuyển tới onClose. E04871. Tra nơi truyền E04011, E04029. */ onClose={onClose}
      /* onCreateInvite của ContractInviteSheetContent chuyển tới onCreateInvite. E04872. Tra nơi truyền E04012, E04030. */ onCreateInvite={onCreateInvite}
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «invitation», «!invitation», «reduced».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [invitation]».
 * Điểm gọi chính gồm «useReducedMotionPreference», «useState», «evaluateSignatureProgress», «isInvitationExpired», «Boolean», «contract.details.tenantEmail.trim».
 * Các lời gọi cập nhật gồm «setNow».
 * Trả về cây giao diện cho React render.
 */
function ContractInviteSheetContent({
  contract,
  invitation,
  busy,
  error,
  onClose,
  onCreateInvite,
}: {
  contract: RentalContractRecord;
  invitation: ActiveSigningInvitation | null;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onCreateInvite: (email?: string) => void;
}) {
  const reduced = useReducedMotionPreference();
  /* Trạng thái «shareNote» được cập nhật qua «setShareNote». K04376 · Nơi đặt lại gồm handleShareLink. */
  const [shareNote, setShareNote] = useState<string | null>(null);
  /* Trạng thái «recipientEmail» được cập nhật qua «setRecipientEmail». */
  const [recipientEmail, setRecipientEmail] = useState('');
  /* Trạng thái «now» được cập nhật qua «setNow» trong «ContractInviteSheetContent». */
  const [now, setNow] = useState(Date.now);

  const sig = evaluateSignatureProgress(contract);
  const expired = isInvitationExpired(invitation, now);
  const hasActiveLink = Boolean(invitation && !expired);
  const canEmail = contract.signingLinkMode === 'EMAIL';
  const contractEmail = contract.details.tenantEmail?.trim();
  const seconds = invitation ? Math.max(0, Math.ceil((Date.parse(invitation.resendAt) - now) / 1000)) : 0;
  const title = contractTitle(contract);

  /* Hiệu ứng liên quan đến «subscribeUiClock», «setNow», «Date.now» khi phụ thuộc thay đổi, gồm «invitation». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    if (!invitation) return;
    const timer = subscribeUiClock(() => setNow(Date.now()), 1000);
    return () => stopUiClock(timer);
  }, [invitation]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!invitation?.shareUrl || expired».
   * Điểm gọi chính gồm «Share.share», «formatSigningTimestamp».
   * Các lời gọi cập nhật gồm «setShareNote».
   * Xử lý lỗi qua «catch».
   * H04462 nhận thao tác từ E04877.
   */
  const handleShareLink = async () => {
    if (!invitation?.shareUrl || expired) return;
    setShareNote(null);
    try {
      await Share.share({
        title: `Mời ký ${title} - Phòng ${contract.roomNumber || ''}`,
        message: `Mời bạn xem và ký ${title} (Phòng ${contract.roomNumber || '—'}). Liên kết có hiệu lực đến ${formatSigningTimestamp(
          invitation.expiresAt
        )}:\n${invitation.shareUrl}`,
      });
    } catch {
      setShareNote('Chưa thể mở hộp thoại chia sẻ. Bạn có thể chọn và sao chép liên kết ở trên.');
    }
  };

  return (
    <Modal
      transparent
      animationType={reduced ? 'none' : 'fade'}
      /* onRequestClose của Modal chuyển tới onClose. E04873. */ onRequestClose={() => {
        if (!busy) onClose();
      }}
    >
      <View style={s.backdrop}>
        <Pressable
          style={s.backdropTap}
          /* onPress của Pressable chuyển tới onClose. E04874. */ onPress={() => {
            if (!busy) onClose();
          }}
        />
        <SafeAreaView edges={['bottom', 'left', 'right']} style={s.sheet}>
          <View style={s.handle} />
          <View style={s.sheetHeader}>
            <View style={{ flex: 1 }}>
              <Text style={s.sheetTitle}>
                Gửi email mời ký hợp đồng
              </Text>
              <Text style={s.sheetSub}>
                Phòng {contract.roomNumber || '—'} · {title}
              </Text>
            </View>
            <AnimatedPressable
              disabled={busy}
              accessibilityLabel="Đóng hộp thoại mời ký"
              style={[s.closeBtn, busy && { opacity: 0.4 }]}
              /* khóa khi busy. E04875. */ onPress={onClose}
            >
              <Feather name="x" size={20} color={c.forestInk} />
            </AnimatedPressable>
          </View>

          <ScrollView
            style={s.sheetScroll}
            contentContainerStyle={{ gap: 14, paddingBottom: 10 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Confirmation Summary Block */}
            <View style={s.infoCard}>
              <KvRow label="Hợp đồng" value={title} />
              <KvRow label="Mã phòng" value={contract.roomNumber || 'Chưa rõ'} />
              <KvRow
                label="Người nhận"
                value={contract.details.tenantName || 'Chưa rõ'}
              />
              {contractEmail && <KvRow label="Email người thuê" value={contractEmail} />}
              <KvRow label="Trạng thái ký" value={sig.summaryLabel} />
              <KvRow
                label="Hiệu lực liên kết"
                value={
                  hasActiveLink && invitation
                    ? `Đến ${formatSigningTimestamp(invitation.expiresAt)}`
                    : '7 ngày kể từ lúc tạo (tạo mới sẽ thay liên kết cũ)'
                }
                last
              />
            </View>

            {canEmail && !contractEmail && (
              <AuthInput label="Email người thuê" keyboardType="email-address" autoCapitalize="none"
                autoComplete="email" autoCorrect={false} maxLength={255} value={recipientEmail}
                editable={!busy} /* «Email người thuê» · hiển thị phụ thuộc canEmail && !contractEmail · cập nhật qua setRecipientEmail. E04876. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setRecipientEmail}
                hint="Địa chỉ này chỉ dùng để gửi lời mời ký." />
            )}
            {!canEmail && <InlineError message="Máy chủ cần địa chỉ HTTPS của NestHub để gửi email mời ký." />}

            {expired && (
              <View style={s.warnBox}>
                <Feather name="clock" size={16} color="#9A6315" style={{ marginTop: 1 }} />
                <Text style={s.warnText}>
                  Liên kết mời ký trước đó đã hết hạn. Bạn có thể gửi lại email mời ký.
                </Text>
              </View>
            )}

            {hasActiveLink && invitation?.shareUrl ? (
              <View style={s.linkReadyCard}>
                <InlineError message={invitation.deliveryError || 'Chưa xác nhận được email đã gửi.'} />
                <Text selectable style={s.linkUrlText}>
                  {invitation.shareUrl}
                </Text>
                <PrimaryButton title="Chia sẻ liên kết ký" icon="share-2" /* «Chia sẻ liên kết ký» · hiển thị phụ thuộc nhánh của hasActiveLink && invitation?.shareUrl · xét !invitation?.shareUrl || expired · cập nhật qua setShareNote. E04877 → H04462. */ onPress={() => { void handleShareLink(); }} />
                {shareNote && <Text style={s.shareNoteText}>{shareNote}</Text>}
              </View>
            ) : hasActiveLink && invitation ? (
              <View style={s.noticeBox}>
                <Feather name="check-circle" size={15} color={c.primary} style={{ marginTop: 1 }} />
                <Text style={s.noticeText}>
                  Đã gửi lời mời ký đến {invitation.maskedEmail}.
                </Text>
              </View>
            ) : null}

            {error && <InlineError message={error} />}
          </ScrollView>

          <View style={s.sheetFooter}>
            <AnimatedPressable
              scaleTo={0.98}
              disabled={busy}
              style={[s.secondaryBtn, busy && { opacity: 0.5 }]}
              /* khóa khi busy. E04878. */ onPress={onClose}
            >
              <Text style={s.secondaryBtnText}>Đóng</Text>
            </AnimatedPressable>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title={busy ? 'Đang gửi email…' : seconds > 0 ? `Gửi lại sau ${seconds}s`
                  : invitation ? 'Gửi lại email' : 'Gửi email mời ký'}
                loading={busy}
                disabled={busy || !canEmail || !sig.canInviteTenant || seconds > 0 || !(contractEmail || recipientEmail.trim())}
                /* khóa khi biểu thức tại chỗ. E04879. */ onPress={() => onCreateInvite(contractEmail ? undefined : recipientEmail.trim())}
              />
            </View>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Owner Typed Signature Confirmation Sheet (POST /{id}/signature)         */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible || !contract».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function ContractOwnerSignSheet({
  visible,
  contract,
  busy,
  error,
  onClose,
  onConfirmSign,
}: {
  visible: boolean;
  contract: RentalContractRecord | null;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onConfirmSign: () => void;
}) {
  if (!visible || !contract) return null;
  return (
    <ContractOwnerSignSheetContent
      key={contract.id}
      contract={contract}
      busy={busy}
      error={error}
      /* onClose của ContractOwnerSignSheetContent chuyển tới onClose. E04880. Tra nơi truyền E04031. */ onClose={onClose}
      /* onConfirmSign của ContractOwnerSignSheetContent chuyển tới onConfirmSign. E04881. Tra nơi truyền E04032. */ onConfirmSign={onConfirmSign}
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduced», «busy».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference», «useState», «contract.details.landlordName.trim».
 * Trả về cây giao diện cho React render.
 */
function ContractOwnerSignSheetContent({
  contract,
  busy,
  error,
  onClose,
  onConfirmSign,
}: {
  contract: RentalContractRecord;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onConfirmSign: () => void;
}) {
  const reduced = useReducedMotionPreference();
  /* Trạng thái «confirmed» được cập nhật qua «setConfirmed». */
  const [confirmed, setConfirmed] = useState(false);
  const landlordName = contract.details.landlordName?.trim() || 'Bên cho thuê';

  return (
    <Modal
      transparent
      animationType={reduced ? 'none' : 'fade'}
      /* onRequestClose của Modal chuyển tới onClose. E04882. */ onRequestClose={() => {
        if (!busy) onClose();
      }}
    >
      <View style={s.backdrop}>
        <Pressable
          style={s.backdropTap}
          /* onPress của Pressable chuyển tới onClose. E04883. */ onPress={() => {
            if (!busy) onClose();
          }}
        />
        <SafeAreaView edges={['bottom', 'left', 'right']} style={s.sheet}>
          <View style={s.handle} />
          <View style={s.sheetHeader}>
            <View style={{ flex: 1 }}>
              <Text style={s.sheetTitle}>Bên cho thuê xác nhận ký</Text>
              <Text style={s.sheetSub}>Ghi nhận chữ ký bằng họ tên trên hệ thống</Text>
            </View>
            <AnimatedPressable
              disabled={busy}
              accessibilityLabel="Đóng hộp thoại ký hợp đồng"
              style={s.closeBtn}
              /* khóa khi busy. E04884. */ onPress={onClose}
            >
              <Feather name="x" size={20} color={c.forestInk} />
            </AnimatedPressable>
          </View>

          <View style={{ gap: 14, paddingTop: 14, paddingBottom: 8 }}>
            <View style={s.typedPreviewBox}>
              <Text style={s.typedPreviewLabel}>Họ tên ghi nhận trên hợp đồng</Text>
              <Text style={s.typedPreviewName}>{landlordName}</Text>
            </View>

            <AnimatedPressable
              scaleTo={0.99}
              disabled={busy}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: confirmed }}
              style={s.consentRow}
              /* khóa khi busy · cập nhật qua setConfirmed. E04885. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setConfirmed(prev => !prev)}
            >
              <View style={[s.checkbox, confirmed && s.checkboxActive]}>
                {confirmed && <Feather name="check" size={13} color="#FFFFFF" />}
              </View>
              <Text style={s.consentText}>
                Tôi đã đọc toàn bộ nội dung hợp đồng này và đồng ý ghi nhận chữ ký bên cho thuê theo phiên bản hiện tại.
              </Text>
            </AnimatedPressable>

            {error && <InlineError message={error} />}
          </View>

          <View style={s.sheetFooter}>
            <AnimatedPressable
              scaleTo={0.98}
              disabled={busy}
              style={s.secondaryBtn}
              /* khóa khi busy. E04886. */ onPress={onClose}
            >
              <Text style={s.secondaryBtnText}>Hủy</Text>
            </AnimatedPressable>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title={busy ? 'Đang lưu chữ ký…' : 'Xác nhận ký'}
                loading={busy}
                disabled={busy || !confirmed}
                /* «busy ? 'Đang lưu chữ ký…' : 'Xác nhận ký'» · khóa khi busy || !confirmed. E04887. */ onPress={onConfirmSign}
              />
            </View>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Table of Contents Bottom Sheet (Tab 2)                                  */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible», «reduced».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference», «items.map».
 * Trả về cây giao diện cho React render.
 */
export function ContractTocSheet({
  visible,
  items,
  onClose,
  onSelect,
}: {
  visible: boolean;
  items: ContractTocItem[];
  onClose: () => void;
  onSelect: (id: string) => void;
}) {
  const reduced = useReducedMotionPreference();
  if (!visible) return null;

  return (
    <Modal transparent animationType={reduced ? 'none' : 'fade'} /* onRequestClose của Modal chuyển tới onClose. E04888. Tra nơi truyền E03994, E04033. */ onRequestClose={onClose}>
      <View style={s.backdrop}>
        <Pressable style={s.backdropTap} /* onPress của Pressable chuyển tới onClose. E04889. Tra nơi truyền E03994, E04033. */ onPress={onClose} />
        <SafeAreaView edges={['bottom', 'left', 'right']} style={s.sheet}>
          <View style={s.handle} />
          <View style={s.sheetHeader}>
            <Text style={s.sheetTitle}>Mục lục hợp đồng</Text>
            <AnimatedPressable
              accessibilityLabel="Đóng mục lục"
              style={s.closeBtn}
              /* onPress của AnimatedPressable chuyển tới onClose. E04890. Tra nơi truyền E03994, E04033. */ onPress={onClose}
            >
              <Feather name="x" size={20} color={c.forestInk} />
            </AnimatedPressable>
          </View>

          <ScrollView
            style={s.sheetScroll}
            contentContainerStyle={{ gap: 8, paddingBottom: 16 }}
            showsVerticalScrollIndicator={false}
          >
            {items.map((item, idx) => (
              <AnimatedPressable
                key={item.id}
                scaleTo={0.99}
                style={s.tocRow}
                /* onPress của AnimatedPressable chuyển tới onSelect, onClose. E04891. Tra nơi truyền E03995, E04034. */ onPress={() => {
                  onSelect(item.id);
                  onClose();
                }}
              >
                <View style={s.tocIndex}>
                  <Text style={s.tocIndexText}>{idx + 1}</Text>
                </View>
                <Text style={s.tocLabel} numberOfLines={2}>
                  {item.label}
                </Text>
                <Feather name="chevron-right" size={16} color={c.textMuted} />
              </AnimatedPressable>
            ))}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Header Overflow Menu Sheet (PDF Export, Refresh, Contract History)      */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible», «reduced», «exportingPdf».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference», «contracts.map», «contractManagementMeta», «join», «filter», «formatContractIsoDate».
 * Trả về cây giao diện cho React render.
 */
export function ContractMenuSheet({
  visible,
  contracts,
  selectedId,
  exportingPdf,
  onClose,
  onExportPdf,
  onRefresh,
  onSelectContract,
}: {
  visible: boolean;
  contracts: RentalContractRecord[];
  selectedId: number | null;
  exportingPdf: boolean;
  onClose: () => void;
  onExportPdf: () => void;
  onRefresh: () => void;
  onSelectContract: (id: number) => void;
}) {
  const reduced = useReducedMotionPreference();
  if (!visible) return null;

  return (
    <Modal transparent animationType={reduced ? 'none' : 'fade'} /* onRequestClose của Modal chuyển tới onClose. E04892. Tra nơi truyền E04035. */ onRequestClose={onClose}>
      <View style={s.backdrop}>
        <Pressable style={s.backdropTap} /* onPress của Pressable chuyển tới onClose. E04893. Tra nơi truyền E04035. */ onPress={onClose} />
        <SafeAreaView edges={['bottom', 'left', 'right']} style={s.sheet}>
          <View style={s.handle} />
          <View style={s.sheetHeader}>
            <Text style={s.sheetTitle}>Tùy chọn hợp đồng</Text>
            <AnimatedPressable
              accessibilityLabel="Đóng menu tùy chọn"
              style={s.closeBtn}
              /* onPress của AnimatedPressable chuyển tới onClose. E04894. Tra nơi truyền E04035. */ onPress={onClose}
            >
              <Feather name="x" size={20} color={c.forestInk} />
            </AnimatedPressable>
          </View>

          <ScrollView
            style={s.sheetScroll}
            contentContainerStyle={{ gap: 10, paddingBottom: 16 }}
            showsVerticalScrollIndicator={false}
          >
            <AnimatedPressable
              scaleTo={0.98}
              disabled={exportingPdf}
              style={[s.menuOption, exportingPdf && { opacity: 0.6 }]}
              /* khóa khi exportingPdf. E04895. Tra nơi truyền E04035, E04036. */ onPress={() => {
                onClose();
                onExportPdf();
              }}
            >
              <View style={s.menuIcon}>
                {exportingPdf ? (
                  <ActivityIndicator size="small" color={c.primary} />
                ) : (
                  <Feather name="download" size={18} color={c.primary} />
                )}
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.menuTitle}>Tải / Chia sẻ bản PDF</Text>
                <Text style={s.menuSub}>
                  Xác thực và xuất đúng phiên bản hợp đồng mới nhất từ hệ thống
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={c.textMuted} />
            </AnimatedPressable>

            <AnimatedPressable
              scaleTo={0.98}
              style={s.menuOption}
              /* onPress của AnimatedPressable chuyển tới onClose, onRefresh. E04896. Tra nơi truyền E04035, E04037. */ onPress={() => {
                onClose();
                onRefresh();
              }}
            >
              <View style={s.menuIcon}>
                <Feather name="refresh-cw" size={18} color={c.primary} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.menuTitle}>Làm mới trạng thái</Text>
                <Text style={s.menuSub}>Cập nhật trạng thái quản lý và chữ ký mới nhất</Text>
              </View>
              <Feather name="chevron-right" size={18} color={c.textMuted} />
            </AnimatedPressable>

            {contracts.length > 1 && (
              <View style={{ gap: 8, marginTop: 6 }}>
                <Text style={s.historyHeading}>
                  Lịch sử hợp đồng phòng này ({contracts.length})
                </Text>
                {contracts.map(record => {
                  const active = record.id === selectedId;
                  const meta = contractManagementMeta(record.status);
                  const dates = [
                    formatContractIsoDate(record.startDate),
                    formatContractIsoDate(record.endDate),
                  ]
                    .filter(Boolean)
                    .join(' – ');
                  return (
                    <AnimatedPressable
                      key={record.id}
                      scaleTo={0.99}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: active }}
                      style={[s.historyRow, active && s.historyRowActive]}
                      /* hiển thị phụ thuộc contracts.length > 1. E04897. Tra nơi truyền E04038, E04035. */ onPress={() => {
                        onSelectContract(record.id);
                        onClose();
                      }}
                    >
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text style={s.historyName} numberOfLines={1}>
                          {record.details.tenantName || contractTitle(record)}
                        </Text>
                        <Text style={s.historyMeta}>
                          {meta.label}
                          {dates ? ` · ${dates}` : ''}
                        </Text>
                      </View>
                      {active && <Feather name="check" size={17} color={c.primary} />}
                    </AnimatedPressable>
                  );
                })}
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ label, value, last, }: { label: string value: string last?: boolean }» từ bên gọi.
 */
function KvRow({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[s.kvRow, last && { borderBottomWidth: 0, paddingBottom: 0 }]}>
      <Text style={s.kvLabel}>{label}</Text>
      <Text style={s.kvValue}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 45, 41, 0.45)',
    justifyContent: 'flex-end',
  },
  backdropTap: { flex: 1 },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: authSpacing.lg,
    paddingTop: 10,
    maxHeight: '85%',
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: c.border,
    alignSelf: 'center',
    marginBottom: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: c.border,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: c.forestInk,
  },
  sheetSub: {
    fontSize: 12.5,
    color: c.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetScroll: {
    paddingTop: 14,
  },
  sheetFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 12,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: c.border,
  },
  secondaryBtn: {
    minHeight: 50,
    paddingHorizontal: 18,
    borderRadius: authRadius.md,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
  },
  infoCard: {
    backgroundColor: c.background,
    borderRadius: authRadius.lg,
    borderWidth: 1,
    borderColor: c.border,
    padding: 14,
    gap: 10,
  },
  kvRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: c.border,
  },
  kvLabel: {
    fontSize: 13,
    color: c.textSecondary,
  },
  kvValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 13.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  noticeBox: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderRadius: authRadius.md,
    backgroundColor: c.softMint,
    borderWidth: 1,
    borderColor: '#C5E3DB',
  },
  noticeText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: c.primaryDark,
  },
  warnBox: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderRadius: authRadius.md,
    backgroundColor: '#FFF7E8',
    borderWidth: 1,
    borderColor: '#F1D4A7',
  },
  warnText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: '#7A4D0D',
  },
  linkReadyCard: {
    backgroundColor: '#F3FAF7',
    borderRadius: authRadius.md,
    borderWidth: 1,
    borderColor: '#C5E3DB',
    padding: 13,
    gap: 8,
  },
  linkUrlText: {
    fontSize: 12.5,
    lineHeight: 18,
    color: c.forestInk,
    backgroundColor: c.surface,
    borderRadius: authRadius.sm,
    borderWidth: 1,
    borderColor: c.border,
    padding: 10,
  },
  shareNoteText: {
    fontSize: 12,
    color: '#9A6315',
  },
  typedPreviewBox: {
    backgroundColor: c.background,
    borderRadius: authRadius.lg,
    borderWidth: 1,
    borderColor: c.border,
    padding: 16,
    alignItems: 'center',
    gap: 6,
  },
  typedPreviewLabel: {
    fontSize: 12,
    color: c.textSecondary,
  },
  typedPreviewName: {
    fontSize: 22,
    fontStyle: 'italic',
    fontWeight: '700',
    color: c.primaryDark,
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: authRadius.md,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: c.border,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxActive: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  consentText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: c.forestInk,
  },
  tocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: authRadius.md,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
  },
  tocIndex: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tocIndexText: {
    fontSize: 12,
    fontWeight: '800',
    color: c.primaryDark,
  },
  tocLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: c.forestInk,
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: authRadius.lg,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  menuSub: {
    fontSize: 12.5,
    color: c.textSecondary,
  },
  historyHeading: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginTop: 4,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: authRadius.md,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
  },
  historyRowActive: {
    borderColor: c.primary,
    backgroundColor: c.softMint,
  },
  historyName: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
  },
  historyMeta: {
    fontSize: 12.5,
    color: c.textSecondary,
  },
});
