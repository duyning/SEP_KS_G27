/*
 * Module Thanh toán, hóa đơn và đặt cọc · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý hóa đơn và công nợ.
 * Phụ thuộc nội bộ gồm «inline-error.tsx», «tokens.ts», «animated-pressable.tsx», «motion.ts», «room-billing.ts».
 * Được tham chiếu từ «bill-detail.tsx», «billing.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «shiftIsoDate», «BillingFilterValue», «BillingFilterSheet», «BillingFilterContent», «BillingPaymentSheet», «BillingPaymentContent», «handleNext».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * billing-sheets.tsx · F01042 · docs/modules/M02.md.
 */
import { Feather } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { InlineError } from '@/components/auth/inline-error';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { useReducedMotionPreference } from '@/constants/motion';
import {
  PAYMENT_METHOD_LABELS,
  describeCycle,
  describeDueDayRule,
  formatBillCode,
  formatBillMoney,
  formatBillingMonthShort,
  formatIsoDateShort,
  formatVndInput,
  generatePaymentRequestKey,
  validateDraftInput,
  validatePaymentInput,
  validateScheduleInput,
  vndValue,
  type BillKind,
  type BillingBill,
  type BillingCandidate,
  type BillingDraftPayload,
  type BillingPaymentPayload,
  type BillingSchedulePayload,
  type BillingStatusFilter,
  type PaymentMethod,
} from '@/services/room-billing';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^\d{4}-\d{2}-\d{2}$/.test(iso)».
 * Nhận «iso: string», «deltaDays: number» từ bên gọi.
 * Điểm gọi chính gồm «test», «d.setUTCDate», «d.getUTCDate», «slice», «d.toISOString».
 * H04433 nhận thao tác từ E04809, E04811.
 */
function shiftIsoDate(iso: string, deltaDays: number): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

/* -------------------------------------------------------------------------- */
/* 1. Billing Filter Bottom Sheet                                              */
/* -------------------------------------------------------------------------- */

/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn và công nợ. */
export interface BillingFilterValue {
  status: BillingStatusFilter;
  roomId: number | null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function BillingFilterSheet({
  visible,
  value,
  rooms,
  earlierCount,
  onClose,
  onApply,
}: {
  visible: boolean;
  value: BillingFilterValue;
  rooms: { roomId: number; roomNumber: string }[];
  earlierCount: number;
  onClose: () => void;
  onApply: (next: BillingFilterValue) => void;
}) {
  if (!visible) return null;
  return (
    <BillingFilterContent
      value={value}
      rooms={rooms}
      earlierCount={earlierCount}
      /* onClose của BillingFilterContent chuyển tới onClose. E04791. Tra nơi truyền E03961. */ onClose={onClose}
      /* onApply của BillingFilterContent chuyển tới onApply. E04792. Tra nơi truyền E03962. */ onApply={onApply}
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduced», «rooms.length > 0».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference», «useState», «statuses.map», «rooms.map».
 * Trả về cây giao diện cho React render.
 */
function BillingFilterContent({
  value,
  rooms,
  earlierCount,
  onClose,
  onApply,
}: {
  value: BillingFilterValue;
  rooms: { roomId: number; roomNumber: string }[];
  earlierCount: number;
  onClose: () => void;
  onApply: (next: BillingFilterValue) => void;
}) {
  const reduced = useReducedMotionPreference();
  /* Trạng thái «draft» được cập nhật qua «setDraft». */
  const [draft, setDraft] = useState<BillingFilterValue>(value);

  const statuses: readonly { key: BillingStatusFilter; label: string }[] = [
    { key: 'ALL', label: 'Tất cả' },
    { key: 'UNPAID', label: 'Chưa thanh toán' },
    { key: 'PARTIAL', label: 'Thu một phần' },
    { key: 'PAID', label: 'Đã thanh toán' },
    { key: 'OVERDUE', label: 'Quá hạn' },
    { key: 'DRAFT', label: 'Bản nháp' },
    { key: 'EARLIER', label: `Công nợ kỳ trước (${earlierCount})` },
  ];

  return (
    <Modal transparent animationType={reduced ? 'none' : 'fade'} /* onRequestClose của Modal chuyển tới onClose. E04793. */ onRequestClose={onClose}>
      <View style={s.backdrop}>
        <Pressable style={s.backdropTap} /* onPress của Pressable chuyển tới onClose. E04794. */ onPress={onClose} />
        <SafeAreaView edges={['bottom', 'left', 'right']} style={[s.sheet, { maxHeight: '84%' }]}>
          <View style={s.handle} />
          <View style={s.sheetHead}>
            <Text style={s.sheetTitle}>Lọc hóa đơn &amp; công nợ</Text>
            <AnimatedPressable accessibilityLabel="Đóng bộ lọc" style={s.closeBtn} /* onPress của AnimatedPressable chuyển tới onClose. E04795. */ onPress={onClose}>
              <Feather name="x" size={19} color={c.forestInk} />
            </AnimatedPressable>
          </View>

          <ScrollView contentContainerStyle={{ gap: 16, paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
            <View style={{ gap: 8 }}>
              <Text style={s.sectionLbl}>Trạng thái</Text>
              <View style={s.chipWrap}>
                {statuses.map(opt => {
                  const active = draft.status === opt.key;
                  return (
                    <AnimatedPressable
                      key={opt.key}
                      scaleTo={0.97}
                      style={[s.chip, active && s.chipActive]}
                      /* cập nhật qua setDraft. E04796. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setDraft(prev => ({ ...prev, status: opt.key }))}
                    >
                      <Text style={[s.chipText, active && s.chipTextActive]}>{opt.label}</Text>
                    </AnimatedPressable>
                  );
                })}
              </View>
            </View>

            {rooms.length > 0 ? (
              <View style={{ gap: 8 }}>
                <Text style={s.sectionLbl}>Phòng</Text>
                <View style={s.chipWrap}>
                  <AnimatedPressable
                    scaleTo={0.97}
                    style={[s.chip, draft.roomId == null && s.chipActive]}
                    /* hiển thị phụ thuộc nhánh của rooms.length > 0 · cập nhật qua setDraft. E04797. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setDraft(prev => ({ ...prev, roomId: null }))}
                  >
                    <Text style={[s.chipText, draft.roomId == null && s.chipTextActive]}>
                      Tất cả phòng
                    </Text>
                  </AnimatedPressable>
                  {rooms.map(r => {
                    const active = draft.roomId === r.roomId;
                    return (
                      <AnimatedPressable
                        key={r.roomId}
                        scaleTo={0.97}
                        style={[s.chip, active && s.chipActive]}
                        /* hiển thị phụ thuộc nhánh của rooms.length > 0 · cập nhật qua setDraft. E04798. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setDraft(prev => ({ ...prev, roomId: r.roomId }))}
                      >
                        <Text style={[s.chipText, active && s.chipTextActive]}>
                          P.{r.roomNumber}
                        </Text>
                      </AnimatedPressable>
                    );
                  })}
                </View>
              </View>
            ) : null}
          </ScrollView>

          <View style={s.footerRow}>
            <AnimatedPressable
              scaleTo={0.98}
              style={s.secondaryBtn}
              /* cập nhật qua setDraft. E04799. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setDraft({ status: 'ALL', roomId: null })}
            >
              <Text style={s.secondaryBtnText}>Đặt lại</Text>
            </AnimatedPressable>
            <AnimatedPressable
              scaleTo={0.98}
              style={s.primaryBtn}
              /* onPress của AnimatedPressable chuyển tới onApply, onClose. E04800. */ onPress={() => {
                onApply(draft);
                onClose();
              }}
            >
              <Text style={s.primaryBtnText}>Áp dụng</Text>
            </AnimatedPressable>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Record Payment Sheet (with In-Sheet Confirmation & Idempotent UUID)     */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible || !bill».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function BillingPaymentSheet({
  visible,
  bill,
  todayIso,
  busy,
  error,
  onClose,
  onSubmit,
}: {
  visible: boolean;
  bill: BillingBill | null;
  todayIso: string;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (payload: BillingPaymentPayload) => void;
}) {
  if (!visible || !bill) return null;
  return (
    <BillingPaymentContent
      bill={bill}
      todayIso={todayIso}
      busy={busy}
      error={error}
      /* onClose của BillingPaymentContent chuyển tới onClose. E04801. Tra nơi truyền E03931. */ onClose={onClose}
      /* onSubmit của BillingPaymentContent chuyển tới onSubmit. E04802. Tra nơi truyền E03932. */ onSubmit={onSubmit}
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduced», «Platform.OS === 'ios'», «confirming».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference», «useState», «formatVndInput», «useRef», «generatePaymentRequestKey», «validatePaymentInput».
 * Trả về cây giao diện cho React render.
 */
function BillingPaymentContent({
  bill,
  todayIso,
  busy,
  error,
  onClose,
  onSubmit,
}: {
  bill: BillingBill;
  todayIso: string;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (payload: BillingPaymentPayload) => void;
}) {
  const reduced = useReducedMotionPreference();
  /* Trạng thái «amountText» được cập nhật qua «setAmountText». */
  const [amountText, setAmountText] = useState(() => formatVndInput(bill.outstanding));
  /* Trạng thái «method» được cập nhật qua «setMethod». */
  const [method, setMethod] = useState<PaymentMethod>('TRANSFER');
  /* Trạng thái «paidOn» được cập nhật qua «setPaidOn». */
  const [paidOn, setPaidOn] = useState(todayIso);
  /* Trạng thái «note» được cập nhật qua «setNote». */
  const [note, setNote] = useState('');
  /* Trạng thái «confirming» được cập nhật qua «setConfirming». K04336 · Nơi đặt lại gồm handleNext. */
  const [confirming, setConfirming] = useState(false);
  /* Trạng thái «localError» được cập nhật qua «setLocalError». K04337 · Nơi đặt lại gồm handleNext, buildPayload, BillingDraftContent. */
  const [localError, setLocalError] = useState<string | null>(null);
  /* Giữ «requestKeyRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const requestKeyRef = useRef<string>(generatePaymentRequestKey());

  const check = validatePaymentInput({
    amountText,
    paidOn,
    todayIso,
    outstanding: bill.outstanding,
  });

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!check.valid».
   * Các lời gọi cập nhật gồm «setLocalError», «setConfirming».
   */
  const handleNext = () => {
    if (!check.valid) {
      setLocalError(check.error);
      return;
    }
    setLocalError(null);
    setConfirming(true);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy || !check.valid», «note.trim()».
   * Điểm gọi chính gồm «onSubmit», «check.amount.toString», «note.trim».
   */
  const handleConfirm = () => {
    if (busy || !check.valid) return;
    onSubmit({
      requestKey: requestKeyRef.current,
      amount: check.amount.toString(),
      paidOn,
      method,
      note: note.trim() ? note.trim() : null,
    });
  };

  return (
    <Modal
      transparent
      animationType={reduced ? 'none' : 'fade'}
      /* cập nhật qua setConfirming. E04803. */ onRequestClose={() => {
        if (busy) return;
        if (confirming) setConfirming(false);
        else onClose();
      }}
    >
      <View style={s.backdrop}>
        <Pressable
          style={s.backdropTap}
          /* onPress của Pressable chuyển tới onClose. E04804. */ onPress={() => {
            if (!busy) onClose();
          }}
        />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <SafeAreaView edges={['bottom', 'left', 'right']} style={[s.sheet, { maxHeight: '90%' }]}>
            <View style={s.handle} />
            <View style={s.sheetHead}>
              <View style={{ flex: 1 }}>
                <Text style={s.sheetTitle}>
                  {confirming ? 'Xác nhận ghi nhận thanh toán' : 'Ghi nhận thanh toán'}
                </Text>
                <Text style={s.sheetSub}>
                  Phiếu {formatBillCode(bill.id)} · Phòng {bill.roomNumber} ·{' '}
                  {bill.tenantName || 'Người thuê'}
                </Text>
              </View>
              <AnimatedPressable
                accessibilityLabel="Đóng ghi nhận thanh toán"
                disabled={busy}
                style={s.closeBtn}
                /* khóa khi busy. E04805. */ onPress={onClose}
              >
                <Feather name="x" size={19} color={c.forestInk} />
              </AnimatedPressable>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: 13, paddingBottom: 10 }}
              showsVerticalScrollIndicator={false}
            >
              {confirming ? (
                <View style={{ gap: 12 }}>
                  <View style={s.summaryBox}>
                    <View style={s.kvRow}>
                      <Text style={s.kvLbl}>Phòng / Phiếu</Text>
                      <Text style={s.kvVal}>
                        P.{bill.roomNumber} · {formatBillCode(bill.id)}
                      </Text>
                    </View>
                    <View style={s.kvRow}>
                      <Text style={s.kvLbl}>Số tiền ghi nhận</Text>
                      <Text style={[s.kvVal, { color: c.primary, fontSize: 16 }]}>
                        {formatBillMoney(check.amount)}
                      </Text>
                    </View>
                    <View style={s.kvRow}>
                      <Text style={s.kvLbl}>Phương thức</Text>
                      <Text style={s.kvVal}>{PAYMENT_METHOD_LABELS[method]}</Text>
                    </View>
                    <View style={s.kvRow}>
                      <Text style={s.kvLbl}>Ngày thanh toán</Text>
                      <Text style={s.kvVal}>{formatIsoDateShort(paidOn)}</Text>
                    </View>
                    <View style={s.divider} />
                    <View style={s.kvRow}>
                      <Text style={s.kvLbl}>Dư nợ dự kiến còn lại</Text>
                      <Text style={s.kvVal}>{formatBillMoney(check.remainingAfter)}</Text>
                    </View>
                  </View>

                  {method === 'TRANSFER' ? (
                    <View style={s.noteBox}>
                      <Feather name="info" size={15} color={c.primary} />
                      <Text style={s.noteText}>
                        Giao dịch chuyển khoản này được lưu theo xác nhận thủ công của chủ trọ,
                        không phải đối soát ngân hàng tự động.
                      </Text>
                    </View>
                  ) : null}

                  <InlineError message={error} />
                </View>
              ) : (
                <>
                  {/* Current Debt Strip */}
                  <View style={s.debtBanner}>
                    <Text style={s.debtLbl}>Công nợ còn thiếu hiện tại</Text>
                    <Text style={s.debtVal}>{formatBillMoney(bill.outstanding)}</Text>
                  </View>

                  {/* Amount Input + Quick Fill Full Remaining */}
                  <View style={{ gap: 6 }}>
                    <View style={s.rowBetween}>
                      <Text style={s.fieldLbl}>Số tiền thực nhận (đ) *</Text>
                      <AnimatedPressable
                        scaleTo={0.97}
                        /* hiển thị phụ thuộc nhánh của confirming · cập nhật qua setAmountText, setLocalError. E04806 → H05570. */ onPress={() => {
                          setAmountText(formatVndInput(bill.outstanding));
                          setLocalError(null);
                        }}
                      >
                        <Text style={s.quickFillLink}>Điền đủ số còn thiếu</Text>
                      </AnimatedPressable>
                    </View>
                    <TextInput
                      style={[s.input, Boolean(localError) && s.inputErr]}
                      value={amountText}
                      /* «Nhập số tiền VND» · hiển thị phụ thuộc nhánh của confirming · cập nhật qua setAmountText, setLocalError. E04807 → H05570. */ onChangeText={val => {
                        setAmountText(formatVndInput(val.replace(/[^\d.,\s]/g, '')));
                        setLocalError(null);
                      }}
                      placeholder="Nhập số tiền VND"
                      placeholderTextColor={c.textMuted}
                      keyboardType="number-pad"
                      editable={!busy}
                    />
                    <Text style={s.helperText}>
                      Dư nợ dự kiến sau thanh toán:{' '}
                      <Text style={{ fontWeight: '700', color: c.forestInk }}>
                        {formatBillMoney(check.remainingAfter)}
                      </Text>
                    </Text>
                  </View>

                  {/* Payment Method */}
                  <View style={{ gap: 7 }}>
                    <Text style={s.fieldLbl}>Phương thức thanh toán</Text>
                    <View style={s.methodRow}>
                      {(['CASH', 'TRANSFER', 'OTHER'] as const).map(m => {
                        const active = method === m;
                        return (
                          <AnimatedPressable
                            key={m}
                            scaleTo={0.97}
                            style={[s.methodPill, active && s.methodPillActive]}
                            /* hiển thị phụ thuộc nhánh của confirming · cập nhật qua setMethod. E04808. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setMethod(m)}
                          >
                            <Text style={[s.methodPillText, active && { color: '#FFFFFF' }]}>
                              {PAYMENT_METHOD_LABELS[m]}
                            </Text>
                          </AnimatedPressable>
                        );
                      })}
                    </View>
                    {method === 'TRANSFER' ? (
                      <Text style={s.helperText}>
                        Chủ trọ tự xác nhận đã nhận tiền chuyển khoản (chưa có đối soát ngân hàng tự
                        động).
                      </Text>
                    ) : null}
                  </View>

                  {/* Payment Date (Date-only <= today) */}
                  <View style={{ gap: 6 }}>
                    <Text style={s.fieldLbl}>Ngày thanh toán</Text>
                    <View style={s.dateStepperRow}>
                      <AnimatedPressable
                        style={s.dateStepBtn}
                        accessibilityLabel="Lùi 1 ngày"
                        /* hiển thị phụ thuộc nhánh của confirming · xét !/^\d{4}-\d{2}-\d{2}$/.test(iso) · cập nhật qua setPaidOn, setLocalError. E04809 → H04433. */ onPress={() => {
                          setPaidOn(prev => shiftIsoDate(prev, -1));
                          setLocalError(null);
                        }}
                      >
                        <Feather name="chevron-left" size={17} color={c.forestInk} />
                      </AnimatedPressable>
                      <TextInput
                        style={[s.input, { flex: 1, textAlign: 'center' }]}
                        value={paidOn}
                        /* «YYYY-MM-DD» · hiển thị phụ thuộc nhánh của confirming · cập nhật qua setPaidOn, setLocalError. E04810. */ onChangeText={val => {
                          setPaidOn(val.replace(/[^0-9-]/g, '').slice(0, 10));
                          setLocalError(null);
                        }}
                        placeholder="YYYY-MM-DD"
                        maxLength={10}
                        editable={!busy}
                      />
                      <AnimatedPressable
                        disabled={paidOn >= todayIso}
                        style={[s.dateStepBtn, paidOn >= todayIso && { opacity: 0.4 }]}
                        accessibilityLabel="Tăng 1 ngày"
                        /* khóa khi paidOn >= todayIso · hiển thị phụ thuộc nhánh của confirming · xét !/^\d{4}-\d{2}-\d{2}$/.test(iso) · cập nhật qua setPaidOn, setLocalError. E04811 → H04433. */ onPress={() => {
                          const next = shiftIsoDate(paidOn, 1);
                          if (next <= todayIso) setPaidOn(next);
                          setLocalError(null);
                        }}
                      >
                        <Feather name="chevron-right" size={17} color={c.forestInk} />
                      </AnimatedPressable>
                    </View>
                  </View>

                  {/* Optional Note / Transaction Ref */}
                  <View style={{ gap: 6 }}>
                    <Text style={s.fieldLbl}>Ghi chú / mã tham chiếu (tùy chọn)</Text>
                    <TextInput
                      style={s.textArea}
                      multiline
                      textAlignVertical="top"
                      value={note}
                      /* «Ví dụ: Mã giao dịch ngân hàng hoặc ghi chú người nộp...» · hiển thị phụ thuộc nhánh của confirming · cập nhật qua setNote. E04812. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setNote}
                      placeholder="Ví dụ: Mã giao dịch ngân hàng hoặc ghi chú người nộp..."
                      placeholderTextColor={c.textMuted}
                      maxLength={400}
                      editable={!busy}
                    />
                  </View>

                  <InlineError message={localError || error} />
                </>
              )}
            </ScrollView>

            <View style={s.footerRow}>
              <AnimatedPressable
                scaleTo={0.98}
                disabled={busy}
                style={s.secondaryBtn}
                /* khóa khi busy · cập nhật qua setConfirming. E04813. */ onPress={() => {
                  if (confirming) setConfirming(false);
                  else onClose();
                }}
              >
                <Text style={s.secondaryBtnText}>{confirming ? 'Quay lại' : 'Đóng'}</Text>
              </AnimatedPressable>
              <AnimatedPressable
                scaleTo={0.98}
                disabled={busy || !check.valid}
                style={[s.primaryBtn, (busy || !check.valid) && { opacity: 0.5 }]}
                /* khóa khi busy || !check.valid. E04814. */ onPress={confirming ? handleConfirm : handleNext}
              >
                {busy ? <ActivityIndicator size="small" color="#FFFFFF" /> : null}
                <Text style={s.primaryBtnText}>
                  {busy
                    ? 'Đang ghi nhận…'
                    : confirming
                      ? 'Xác nhận ghi nhận'
                      : 'Tiếp tục xác nhận'}
                </Text>
              </AnimatedPressable>
            </View>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Create / Edit Bill Draft & Supplemental Utilities Sheet                 */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible || !candidate».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function BillingDraftSheet({
  visible,
  propertyId,
  propertyName,
  month,
  candidate,
  kind,
  bill,
  busy,
  error,
  onClose,
  onSaveDraft,
  onSaveAndIssue,
}: {
  visible: boolean;
  propertyId: number;
  propertyName: string;
  month: string;
  candidate: BillingCandidate | null;
  kind: BillKind;
  bill: BillingBill | null;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSaveDraft: (payload: BillingDraftPayload) => void;
  onSaveAndIssue: (payload: BillingDraftPayload) => void;
}) {
  if (!visible || !candidate) return null;
  return (
    <BillingDraftContent
      propertyId={propertyId}
      propertyName={propertyName}
      month={month}
      candidate={candidate}
      kind={kind}
      bill={bill}
      busy={busy}
      error={error}
      /* onClose của BillingDraftContent chuyển tới onClose. E04815. Tra nơi truyền E03963. */ onClose={onClose}
      /* onSaveDraft của BillingDraftContent chuyển tới onSaveDraft. E04816. Tra nơi truyền E03964. */ onSaveDraft={onSaveDraft}
      /* onSaveAndIssue của BillingDraftContent chuyển tới onSaveAndIssue. E04817. Tra nơi truyền E03965. */ onSaveAndIssue={onSaveAndIssue}
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isSupplemental», «bill», «utilities».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference», «Boolean», «useState», «formatVndInput», «source.map», «useRef».
 * Trả về cây giao diện cho React render.
 */
function BillingDraftContent({
  propertyId,
  propertyName,
  month,
  candidate,
  kind,
  bill,
  busy,
  error,
  onClose,
  onSaveDraft,
  onSaveAndIssue,
}: {
  propertyId: number;
  propertyName: string;
  month: string;
  candidate: BillingCandidate;
  kind: BillKind;
  bill: BillingBill | null;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSaveDraft: (payload: BillingDraftPayload) => void;
  onSaveAndIssue: (payload: BillingDraftPayload) => void;
}) {
  const reduced = useReducedMotionPreference();
  const isSupplemental = kind === 'UTILITIES';
  const utilities = candidate.utilities;
  const utilitiesBlocked = Boolean(candidate.utilitiesAlreadyBilled && !bill?.includesUtilities);

  /* Trạng thái «dueDate» được cập nhật qua «setDueDate». */
  const [dueDate, setDueDate] = useState(
    () => bill?.dueDate || (isSupplemental ? candidate.utilityDueDate : candidate.dueDate) || ''
  );
  /* Trạng thái «rentText» được cập nhật qua «setRentText». */
  const [rentText, setRentText] = useState(() =>
    isSupplemental ? '0' : formatVndInput(bill?.rentAmount ?? candidate.rent?.amount ?? '0')
  );
  /* Trạng thái «includeUtilities» được cập nhật qua «setIncludeUtilities». */
  const [includeUtilities, setIncludeUtilities] = useState(() =>
    isSupplemental
      ? true
      : bill
        ? Boolean(bill.includesUtilities)
        : Boolean(utilities && !utilitiesBlocked)
  );
  /* Trạng thái «charges» được cập nhật qua «setCharges». */
  const [charges, setCharges] = useState<{ key: number; label: string; amount: string }[]>(() => {
    const source = isSupplemental ? [] : bill?.charges ?? candidate.suggestedCharges ?? [];
    return source.map((item, idx) => ({
      key: idx + 1,
      label: item.label || '',
      amount: formatVndInput(item.amount),
    }));
  });
  /* Trạng thái «showMeterDetail» được cập nhật qua «setShowMeterDetail». */
  const [showMeterDetail, setShowMeterDetail] = useState(false);
  /* Trạng thái «confirmIssue» được cập nhật qua «setConfirmIssue». */
  const [confirmIssue, setConfirmIssue] = useState(false);
  /* Trạng thái «localError» được cập nhật qua «setLocalError» trong «handleNext». K04346 · Nơi đặt lại gồm handleNext, BillingPaymentContent, buildPayload. */
  const [localError, setLocalError] = useState<string | null>(null);
  /* Giữ «nextChargeKey» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const nextChargeKey = useRef(charges.length + 1);

  const validation = validateDraftInput({
    kind,
    dueDate,
    rentText,
    includeUtilities,
    utilities,
    utilitiesBlockedByOtherBill: utilitiesBlocked,
    charges,
  });

  const utilitiesSum = utilities
    ? vndValue(utilities.electricityAmount) + vndValue(utilities.waterAmount)
    : 0n;

  const canIssueDirectly = Boolean(
    !candidate.issue &&
      validation.valid &&
      (isSupplemental || candidate.schedule || vndValue(validation.rentAmount) === 0n)
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!validation.valid».
   * Các lời gọi cập nhật gồm «setLocalError».
   * H04442 nhận thao tác từ E04830, E04831, E04832.
   */
  const buildPayload = (): BillingDraftPayload | null => {
    if (!validation.valid) {
      setLocalError(validation.error);
      return null;
    }
    setLocalError(null);
    return {
      period: {
        propertyId,
        roomId: candidate.roomId,
        tenancyKey: candidate.tenancyKey,
        month,
      },
      kind,
      revision: bill?.revision ?? null,
      dueDate,
      rentAmount: validation.rentAmount,
      includeUtilities,
      charges: validation.cleanCharges,
    };
  };

  return (
    <Modal
      transparent
      animationType={reduced ? 'none' : 'fade'}
      /* cập nhật qua setConfirmIssue. E04818. */ onRequestClose={() => {
        if (busy) return;
        if (confirmIssue) setConfirmIssue(false);
        else onClose();
      }}
    >
      <View style={s.backdrop}>
        <Pressable
          style={s.backdropTap}
          /* onPress của Pressable chuyển tới onClose. E04819. */ onPress={() => {
            if (!busy) onClose();
          }}
        />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <SafeAreaView edges={['bottom', 'left', 'right']} style={[s.sheet, { maxHeight: '90%' }]}>
            <View style={s.handle} />
            <View style={s.sheetHead}>
              <View style={{ flex: 1 }}>
                <Text style={s.sheetTitle}>
                  {confirmIssue
                    ? 'Xác nhận phát hành hóa đơn'
                    : isSupplemental
                      ? 'Lập hóa đơn điện nước bổ sung'
                      : bill
                        ? 'Chỉnh sửa hóa đơn nháp'
                        : 'Tạo hóa đơn'}
                </Text>
                <Text style={s.sheetSub}>
                  {propertyName} · P.{candidate.roomNumber} · Kỳ {formatBillingMonthShort(month)}
                </Text>
              </View>
              <AnimatedPressable
                accessibilityLabel="Đóng lập phiếu"
                disabled={busy}
                style={s.closeBtn}
                /* khóa khi busy. E04820. */ onPress={onClose}
              >
                <Feather name="x" size={19} color={c.forestInk} />
              </AnimatedPressable>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: 13, paddingBottom: 10 }}
              showsVerticalScrollIndicator={false}
            >
              {confirmIssue ? (
                <View style={{ gap: 12 }}>
                  <View style={s.noteBox}>
                    <Feather name="send" size={15} color={c.primary} />
                    <Text style={s.noteText}>
                      Phát hành phiếu sẽ chốt các khoản thu và đưa vào công nợ. Phát hành không tự
                      đánh dấu là đã thanh toán.
                    </Text>
                  </View>
                  <View style={s.summaryBox}>
                    <View style={s.kvRow}>
                      <Text style={s.kvLbl}>Loại phiếu</Text>
                      <Text style={s.kvVal}>
                        {isSupplemental ? 'Điện nước bổ sung' : 'Hóa đơn kỳ'}
                      </Text>
                    </View>
                    <View style={s.kvRow}>
                      <Text style={s.kvLbl}>Hạn thanh toán</Text>
                      <Text style={s.kvVal}>{formatIsoDateShort(dueDate)}</Text>
                    </View>
                    <View style={s.divider} />
                    <View style={s.kvRow}>
                      <Text style={s.kvLbl}>Tổng phải thu</Text>
                      <Text style={[s.kvVal, { color: c.primary, fontSize: 16 }]}>
                        {formatBillMoney(validation.totalAmount)}
                      </Text>
                    </View>
                  </View>
                  <InlineError message={error} />
                </View>
              ) : (
                <>
                  {/* Due Date */}
                  <View style={{ gap: 6 }}>
                    <Text style={s.fieldLbl}>Hạn thanh toán (YYYY-MM-DD) *</Text>
                    <TextInput
                      style={s.input}
                      value={dueDate}
                      /* «YYYY-MM-DD» · hiển thị phụ thuộc nhánh của confirmIssue · cập nhật qua setDueDate, setLocalError. E04821. */ onChangeText={val => {
                        setDueDate(val.replace(/[^0-9-]/g, '').slice(0, 10));
                        setLocalError(null);
                      }}
                      placeholder="YYYY-MM-DD"
                      maxLength={10}
                      editable={!busy}
                    />
                  </View>

                  {/* Rent Amount (Main bill only) */}
                  {!isSupplemental ? (
                    <View style={{ gap: 6 }}>
                      <Text style={s.fieldLbl}>
                        Tiền phòng kỳ này (đ)
                        {candidate.rent
                          ? ` · ${formatIsoDateShort(candidate.rent.from)} – ${formatIsoDateShort(candidate.rent.through)}`
                          : ''}
                      </Text>
                      <TextInput
                        style={s.input}
                        value={rentText}
                        /* «0» · hiển thị phụ thuộc nhánh của !isSupplemental · cập nhật qua setRentText, setLocalError. E04822 → H05570. */ onChangeText={val => {
                          setRentText(formatVndInput(val.replace(/[^\d.,\s]/g, '')));
                          setLocalError(null);
                        }}
                        keyboardType="number-pad"
                        placeholder="0"
                        editable={!busy && Boolean(candidate.rent)}
                      />
                      {!candidate.rent ? (
                        <Text style={s.helperText}>
                          Kỳ này chưa đến lượt thu tiền phòng theo chu kỳ đã thiết lập.
                        </Text>
                      ) : null}
                    </View>
                  ) : null}

                  {/* Finalized Utilities Block (Anti-Duplicate Protected) */}
                  <View style={s.summaryBox}>
                    <View style={s.rowBetween}>
                      <Text style={s.sectionLbl}>Điện nước đã chốt kỳ {formatBillingMonthShort(month)}</Text>
                      {!isSupplemental && utilities && !utilitiesBlocked ? (
                        <AnimatedPressable
                          scaleTo={0.97}
                          style={[s.togglePill, includeUtilities && s.togglePillActive]}
                          /* hiển thị phụ thuộc nhánh của !isSupplemental && utilities && !utilitiesBlocked · cập nhật qua setIncludeUtilities. E04823. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setIncludeUtilities(v => !v)}
                        >
                          <Text style={[s.togglePillText, includeUtilities && { color: '#FFFFFF' }]}>
                            {includeUtilities ? 'Đang gộp' : 'Không gộp'}
                          </Text>
                        </AnimatedPressable>
                      ) : null}
                    </View>

                    {utilitiesBlocked ? (
                      <Text style={s.blockedText}>
                        Khoản điện nước kỳ này đã được tính ở một phiếu khác — hệ thống khóa để
                        chống tính trùng.
                      </Text>
                    ) : !utilities ? (
                      <Text style={s.helperText}>
                        Chưa có chỉ số điện nước đã chốt trong mục Ghi điện nước.
                      </Text>
                    ) : (
                      <>
                        <View style={s.kvRow}>
                          <Text style={s.kvLbl}>Tiền điện (đã chốt)</Text>
                          <Text style={s.kvVal}>{formatBillMoney(utilities.electricityAmount)}</Text>
                        </View>
                        <View style={s.kvRow}>
                          <Text style={s.kvLbl}>Tiền nước (đã chốt)</Text>
                          <Text style={s.kvVal}>{formatBillMoney(utilities.waterAmount)}</Text>
                        </View>
                        <View style={s.kvRow}>
                          <Text style={[s.kvLbl, { fontWeight: '700', color: c.forestInk }]}>
                            Tổng điện nước
                          </Text>
                          <Text style={[s.kvVal, { color: c.primary }]}>
                            {formatBillMoney(utilitiesSum)}
                          </Text>
                        </View>

                        <AnimatedPressable
                          /* hiển thị phụ thuộc nhánh của !utilities · cập nhật qua setShowMeterDetail. E04824. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setShowMeterDetail(v => !v)}
                          style={{ paddingVertical: 2 }}
                        >
                          <Text style={s.quickFillLink}>
                            {showMeterDetail ? 'Ẩn chi tiết chỉ số' : 'Xem chi tiết chỉ số đã chốt'}
                          </Text>
                        </AnimatedPressable>

                        {showMeterDetail ? (
                          <View style={s.meterReadOnlyBox}>
                            <Text style={s.helperText}>
                              Ngày chốt: {formatIsoDateShort(utilities.readOn)}
                            </Text>
                            <Text style={s.helperText}>
                              Điện: {utilities.electricityStart ?? '—'} →{' '}
                              {utilities.electricityEnd ?? '—'} kWh (đơn giá{' '}
                              {formatBillMoney(utilities.electricityRate)})
                            </Text>
                            <Text style={s.helperText}>
                              Nước ({utilities.waterMode || 'METER'}):{' '}
                              {utilities.waterMode === 'METER'
                                ? `${utilities.waterStart ?? '—'} → ${utilities.waterEnd ?? '—'} m³`
                                : utilities.waterMode === 'PER_PERSON'
                                  ? `${utilities.occupantCount ?? '—'} người`
                                  : 'Cố định'}{' '}
                              (đơn giá {formatBillMoney(utilities.waterRate)})
                            </Text>
                          </View>
                        ) : null}
                      </>
                    )}
                  </View>

                  {/* Extra Charges (Main bill only) */}
                  {!isSupplemental ? (
                    <View style={{ gap: 8 }}>
                      <View style={s.rowBetween}>
                        <Text style={s.fieldLbl}>Khoản phí khác ({charges.length}/20)</Text>
                        {charges.length < 20 ? (
                          <AnimatedPressable
                            /* hiển thị phụ thuộc nhánh của charges.length < 20 · cập nhật qua setCharges. E04825. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() =>
                              setCharges(prev => [
                                ...prev,
                                { key: nextChargeKey.current++, label: '', amount: '' },
                              ])
                            }
                          >
                            <Text style={s.quickFillLink}>+ Thêm khoản phí</Text>
                          </AnimatedPressable>
                        ) : null}
                      </View>
                      {charges.map(item => (
                        <View key={item.key} style={s.chargeEditRow}>
                          <TextInput
                            style={[s.input, { flex: 1.3 }]}
                            value={item.label}
                            /* «Tên phí (VD: Internet)» · hiển thị phụ thuộc nhánh của !isSupplemental · cập nhật qua setCharges. E04826. */ onChangeText={val =>
                              setCharges(prev =>
                                prev.map(row => (row.key === item.key ? { ...row, label: val } : row))
                              )
                            }
                            placeholder="Tên phí (VD: Internet)"
                            placeholderTextColor={c.textMuted}
                            maxLength={100}
                            editable={!busy}
                          />
                          <TextInput
                            style={[s.input, { flex: 1 }]}
                            value={item.amount}
                            /* «Số tiền» · hiển thị phụ thuộc nhánh của !isSupplemental · cập nhật qua setCharges. E04827 → H05570. */ onChangeText={val =>
                              setCharges(prev =>
                                prev.map(row =>
                                  row.key === item.key
                                    ? { ...row, amount: formatVndInput(val.replace(/[^\d.,\s]/g, '')) }
                                    : row
                                )
                              )
                            }
                            placeholder="Số tiền"
                            placeholderTextColor={c.textMuted}
                            keyboardType="number-pad"
                            editable={!busy}
                          />
                          <AnimatedPressable
                            accessibilityLabel="Xóa khoản phí"
                            style={s.removeChargeBtn}
                            /* hiển thị phụ thuộc nhánh của !isSupplemental · cập nhật qua setCharges. E04828. */ onPress={() =>
                              setCharges(prev => prev.filter(row => row.key !== item.key))
                            }
                          >
                            <Feather name="trash-2" size={16} color={c.error} />
                          </AnimatedPressable>
                        </View>
                      ))}
                    </View>
                  ) : null}

                  {/* Total Summary */}
                  <View style={s.debtBanner}>
                    <Text style={s.debtLbl}>Tổng phải thu</Text>
                    <Text style={[s.debtVal, { color: c.primary }]}>
                      {formatBillMoney(validation.totalAmount)}
                    </Text>
                  </View>

                  <InlineError message={localError || error} />
                </>
              )}
            </ScrollView>

            <View style={s.footerRow}>
              {confirmIssue ? (
                <>
                  <AnimatedPressable
                    scaleTo={0.98}
                    disabled={busy}
                    style={s.secondaryBtn}
                    /* khóa khi busy · hiển thị phụ thuộc nhánh của confirmIssue · cập nhật qua setConfirmIssue. E04829. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setConfirmIssue(false)}
                  >
                    <Text style={s.secondaryBtnText}>Quay lại</Text>
                  </AnimatedPressable>
                  <AnimatedPressable
                    scaleTo={0.98}
                    disabled={busy}
                    style={[s.primaryBtn, busy && { opacity: 0.6 }]}
                    /* khóa khi busy · hiển thị phụ thuộc nhánh của confirmIssue · xét !validation.valid · cập nhật qua setLocalError. E04830 → H04442. */ onPress={() => {
                      const payload = buildPayload();
                      if (payload) onSaveAndIssue(payload);
                    }}
                  >
                    {busy ? <ActivityIndicator size="small" color="#FFFFFF" /> : null}
                    <Text style={s.primaryBtnText}>
                      {busy ? 'Đang phát hành…' : 'Xác nhận phát hành'}
                    </Text>
                  </AnimatedPressable>
                </>
              ) : (
                <>
                  <AnimatedPressable
                    scaleTo={0.98}
                    disabled={busy}
                    style={[s.secondaryBtn, busy && { opacity: 0.5 }]}
                    /* khóa khi busy · hiển thị phụ thuộc nhánh của confirmIssue · xét !validation.valid · cập nhật qua setLocalError. E04831 → H04442. */ onPress={() => {
                      const payload = buildPayload();
                      if (payload) onSaveDraft(payload);
                    }}
                  >
                    <Text style={s.secondaryBtnText}>Lưu bản nháp</Text>
                  </AnimatedPressable>
                  <AnimatedPressable
                    scaleTo={0.98}
                    disabled={busy || !canIssueDirectly}
                    style={[s.primaryBtn, (busy || !canIssueDirectly) && { opacity: 0.5 }]}
                    /* khóa khi busy || !canIssueDirectly · hiển thị phụ thuộc nhánh của confirmIssue · xét !validation.valid · cập nhật qua setConfirmIssue, setLocalError. E04832 → H04442. */ onPress={() => {
                      const payload = buildPayload();
                      if (payload) setConfirmIssue(true);
                    }}
                  >
                    <Text style={s.primaryBtnText}>Phát hành phiếu</Text>
                  </AnimatedPressable>
                </>
              )}
            </View>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Billing Cycle Schedule Sheet                                             */
/* -------------------------------------------------------------------------- */

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!visible || !candidate».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function BillingScheduleSheet({
  visible,
  propertyId,
  month,
  candidate,
  busy,
  error,
  onClose,
  onSave,
}: {
  visible: boolean;
  propertyId: number;
  month: string;
  candidate: BillingCandidate | null;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSave: (payload: BillingSchedulePayload) => void;
}) {
  if (!visible || !candidate) return null;
  return (
    <BillingScheduleContent
      propertyId={propertyId}
      month={month}
      candidate={candidate}
      busy={busy}
      error={error}
      /* onClose của BillingScheduleContent chuyển tới onClose. E04833. Tra nơi truyền E03966. */ onClose={onClose}
      /* onSave của BillingScheduleContent chuyển tới onSave. E04834. Tra nơi truyền E03967. */ onSave={onSave}
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduced», «Platform.OS === 'ios'», «monthEndNote».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference», «useState», «String», «Number», «describeDueDayRule», «formatIsoDateShort».
 * Trả về cây giao diện cho React render.
 */
function BillingScheduleContent({
  propertyId,
  month,
  candidate,
  busy,
  error,
  onClose,
  onSave,
}: {
  propertyId: number;
  month: string;
  candidate: BillingCandidate;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSave: (payload: BillingSchedulePayload) => void;
}) {
  const reduced = useReducedMotionPreference();
  /* Trạng thái «cycleMonths» được cập nhật qua «setCycleMonths». */
  const [cycleMonths, setCycleMonths] = useState(candidate.schedule?.cycleMonths || 1);
  /* Trạng thái «dueDayText» được cập nhật qua «setDueDayText». */
  const [dueDayText, setDueDayText] = useState(String(candidate.schedule?.dueDay || 5));
  /* Trạng thái «firstDueDate» được cập nhật qua «setFirstDueDate». */
  const [firstDueDate, setFirstDueDate] = useState(
    candidate.schedule?.firstDueDate || candidate.dueDate || candidate.startDate || ''
  );
  /* Trạng thái «localError» được cập nhật qua «setLocalError» trong «handleNext», «buildPayload». K04352 · Nơi đặt lại gồm handleNext, BillingPaymentContent, buildPayload. */
  const [localError, setLocalError] = useState<string | null>(null);

  const dueDayNum = Number(dueDayText);
  const monthEndNote = describeDueDayRule(dueDayNum);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «err».
   * Điểm gọi chính gồm «validateScheduleInput», «onSave».
   * Các lời gọi cập nhật gồm «setLocalError».
   * H04445 nhận thao tác từ E04842.
   */
  const handleSave = () => {
    const err = validateScheduleInput({
      cycleMonths,
      dueDay: dueDayNum,
      firstDueDate,
    });
    if (err) {
      setLocalError(err);
      return;
    }
    setLocalError(null);
    onSave({
      period: {
        propertyId,
        roomId: candidate.roomId,
        tenancyKey: candidate.tenancyKey,
        month,
      },
      cycleMonths,
      dueDay: dueDayNum,
      firstDueDate,
    });
  };

  return (
    <Modal
      transparent
      animationType={reduced ? 'none' : 'fade'}
      /* onRequestClose của Modal chuyển tới onClose. E04835. */ onRequestClose={() => {
        if (!busy) onClose();
      }}
    >
      <View style={s.backdrop}>
        <Pressable
          style={s.backdropTap}
          /* onPress của Pressable chuyển tới onClose. E04836. */ onPress={() => {
            if (!busy) onClose();
          }}
        />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <SafeAreaView edges={['bottom', 'left', 'right']} style={[s.sheet, { maxHeight: '88%' }]}>
            <View style={s.handle} />
            <View style={s.sheetHead}>
              <View style={{ flex: 1 }}>
                <Text style={s.sheetTitle}>Thiết lập chu kỳ thu tiền</Text>
                <Text style={s.sheetSub}>
                  Phòng {candidate.roomNumber} · {candidate.tenantName || 'Người thuê'}
                </Text>
              </View>
              <AnimatedPressable
                accessibilityLabel="Đóng thiết lập chu kỳ"
                disabled={busy}
                style={s.closeBtn}
                /* khóa khi busy. E04837. */ onPress={onClose}
              >
                <Feather name="x" size={19} color={c.forestInk} />
              </AnimatedPressable>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: 14, paddingBottom: 10 }}
              showsVerticalScrollIndicator={false}
            >
              <View style={s.noteBox}>
                <Feather name="calendar" size={15} color={c.primary} />
                <Text style={s.noteText}>
                  Đợt thuê bắt đầu từ {formatIsoDateShort(candidate.startDate)}. Lưu chu kỳ chỉ áp
                  dụng lịch thu cho đợt thuê này — không tự phát hành phiếu hay ghi nhận thanh toán.
                </Text>
              </View>

              <View style={{ gap: 8 }}>
                <Text style={s.fieldLbl}>Chu kỳ thu tiền ({describeCycle(cycleMonths)})</Text>
                <View style={s.chipWrap}>
                  {[1, 2, 3, 6, 12].map(m => {
                    const active = cycleMonths === m;
                    return (
                      <AnimatedPressable
                        key={m}
                        scaleTo={0.97}
                        style={[s.chip, active && s.chipActive]}
                        /* cập nhật qua setCycleMonths. E04838. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setCycleMonths(m)}
                      >
                        <Text style={[s.chipText, active && s.chipTextActive]}>
                          {describeCycle(m)}
                        </Text>
                      </AnimatedPressable>
                    );
                  })}
                </View>
              </View>

              <View style={{ gap: 6 }}>
                <Text style={s.fieldLbl}>Ngày thu dự định hằng kỳ (1–31) *</Text>
                <TextInput
                  style={s.input}
                  value={dueDayText}
                  /* «Ví dụ: 5» · cập nhật qua setDueDayText, setLocalError. E04839. */ onChangeText={val => {
                    setDueDayText(val.replace(/\D/g, '').slice(0, 2));
                    setLocalError(null);
                  }}
                  keyboardType="number-pad"
                  placeholder="Ví dụ: 5"
                  editable={!busy}
                />
                {monthEndNote ? <Text style={s.helperText}>{monthEndNote}</Text> : null}
              </View>

              <View style={{ gap: 6 }}>
                <Text style={s.fieldLbl}>Hạn thanh toán lần đầu (YYYY-MM-DD) *</Text>
                <TextInput
                  style={s.input}
                  value={firstDueDate}
                  /* «YYYY-MM-DD» · cập nhật qua setFirstDueDate, setLocalError. E04840. */ onChangeText={val => {
                    setFirstDueDate(val.replace(/[^0-9-]/g, '').slice(0, 10));
                    setLocalError(null);
                  }}
                  placeholder="YYYY-MM-DD"
                  maxLength={10}
                  editable={!busy}
                />
                <Text style={s.helperText}>
                  Các kỳ sau sẽ nối tiếp từ hạn thanh toán lần đầu theo đúng chu kỳ đã chọn và tự
                  khóa chu kỳ sau khi phát hành phiếu chính đầu tiên.
                </Text>
              </View>

              <InlineError message={localError || error} />
            </ScrollView>

            <View style={s.footerRow}>
              <AnimatedPressable
                scaleTo={0.98}
                disabled={busy}
                style={s.secondaryBtn}
                /* khóa khi busy. E04841. */ onPress={onClose}
              >
                <Text style={s.secondaryBtnText}>Hủy</Text>
              </AnimatedPressable>
              <AnimatedPressable
                scaleTo={0.98}
                disabled={busy}
                style={[s.primaryBtn, busy && { opacity: 0.6 }]}
                /* khóa khi busy · xét err · cập nhật qua setLocalError. E04842 → H04445. */ onPress={handleSave}
              >
                {busy ? <ActivityIndicator size="small" color="#FFFFFF" /> : null}
                <Text style={s.primaryBtnText}>
                  {busy ? 'Đang lưu chu kỳ…' : 'Lưu chu kỳ'}
                </Text>
              </AnimatedPressable>
            </View>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 45, 41, 0.48)',
    justifyContent: 'flex-end',
  },
  backdropTap: {
    flex: 1,
  },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 14,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: c.border,
    alignSelf: 'center',
    marginBottom: 10,
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 17.5,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionLbl: {
    fontSize: 13.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  fieldLbl: {
    fontSize: 13,
    fontWeight: '600',
    color: c.forestInk,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: authRadius.round,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
  },
  chipActive: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: c.forestInk,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  debtBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 13,
    borderRadius: 13,
    backgroundColor: c.softMint,
  },
  debtLbl: {
    fontSize: 13,
    fontWeight: '600',
    color: c.forestInk,
  },
  debtVal: {
    fontSize: 17,
    fontWeight: '800',
    color: c.forestInk,
    fontVariant: ['tabular-nums'],
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  quickFillLink: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primary,
  },
  input: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    paddingHorizontal: 12,
    fontSize: 15,
    fontWeight: '600',
    color: c.forestInk,
    fontVariant: ['tabular-nums'],
  },
  inputErr: {
    borderColor: c.error,
  },
  textArea: {
    minHeight: 74,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    padding: 11,
    fontSize: 14,
    color: c.forestInk,
  },
  helperText: {
    fontSize: 12.5,
    lineHeight: 18,
    color: c.textSecondary,
  },
  blockedText: {
    fontSize: 12.5,
    lineHeight: 18,
    color: '#92400E',
    fontWeight: '600',
  },
  methodRow: {
    flexDirection: 'row',
    gap: 8,
  },
  methodPill: {
    flex: 1,
    minHeight: 40,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodPillActive: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  methodPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: c.forestInk,
  },
  dateStepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateStepBtn: {
    width: 44,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryBox: {
    backgroundColor: c.background,
    borderRadius: 14,
    padding: 13,
    borderWidth: 1,
    borderColor: c.border,
    gap: 8,
  },
  kvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  kvLbl: {
    fontSize: 13,
    color: c.textSecondary,
  },
  kvVal: {
    fontSize: 13.5,
    fontWeight: '700',
    color: c.forestInk,
    fontVariant: ['tabular-nums'],
  },
  divider: {
    height: 1,
    backgroundColor: c.border,
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 11,
    borderRadius: 12,
    backgroundColor: c.softMint,
  },
  noteText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: c.forestInk,
  },
  togglePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: authRadius.round,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
  },
  togglePillActive: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  togglePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: c.forestInk,
  },
  meterReadOnlyBox: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    gap: 4,
  },
  chargeEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  removeChargeBtn: {
    width: 38,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: c.border,
  },
  secondaryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 13,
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
  primaryBtn: {
    flex: 1.35,
    minHeight: 48,
    borderRadius: 13,
    backgroundColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  primaryBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
