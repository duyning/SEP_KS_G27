/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho «[billId]».
 * Phụ thuộc nội bộ gồm «tokens.ts», «use-realtime-resource.ts», «auth.ts», «payment-qr-utils.ts», «tenant-billing.ts».
 * Điểm đọc đầu tiên gồm «makeIdempotencyKey», «TenantBillDetailScreen», «fetchDetail», «handleCopy», «handleSaveQr», «handleShareQr», «pickImage».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * [billId].tsx · F00961 · docs/modules/M04.md. Mở qua /bills/[billId]. Kiểm tra layout và phiên theo màn hình.
 */
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {useRealtimeResource} from '@/hooks/use-realtime-resource';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authColors as c } from '@/components/auth/tokens';
import { tokenStore } from '@/services/auth';
import {
  copyPaymentText,
  saveQrImageToGallery,
  shareQrImage,
} from '@/services/payment-qr-utils';
import {
  TENANT_BILL_STATUS_LABELS,
  TENANT_PAYMENT_METHOD_LABELS,
  fetchTenantBillDetail,
  formatTenantDate,
  formatTenantMonth,
  formatTenantVnd,
  submitTenantPaymentConfirmation,
  type TenantBillDetail,
} from '@/services/tenant-billing';

const WATER_MODE_TEXT: Record<string, string> = {
  METER: 'Theo đồng hồ (m³)',
  PER_PERSON: 'Theo đầu người',
  FIXED: 'Thu cố định theo phòng',
};

const PROOF_STATUS_TEXT: Record<string, { label: string; bg: string; fg: string }> = {
  PENDING: { label: 'Chờ xác nhận', bg: '#FFFBEB', fg: '#B45309' },
  APPROVED: { label: 'Đã xác nhận', bg: '#ECFDF5', fg: '#047857' },
  CONFIRMED: { label: 'Đã xác nhận', bg: '#ECFDF5', fg: '#047857' },
  REJECTED: { label: 'Bị từ chối', bg: '#FEF2F2', fg: '#B91C1C' },
};

/*
 * Điểm gọi chính gồm «Date.now», «slice», «toString».
 * Điểm gọi trong mã gồm «TenantBillDetailScreen», «handleSubmitConfirmation».
 * H03925 nhận thao tác từ E03814.
 */
function makeIdempotencyKey(): string {
  return `mob-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «event.type==='foreground'||Number(event.resourceId)===numericId», «sData», «loading».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [numericId, reloadTick]».
 * Điểm gọi chính gồm «useLocalSearchParams», «Number», «useState», «makeIdempotencyKey», «useRealtimeResource», «fetchDetail».
 * Các lời gọi cập nhật gồm «setReloadTick».
 * Trả về cây giao diện cho React render.
 */
export default function TenantBillDetailScreen() {
  const { billId } = useLocalSearchParams<{ billId: string }>();
  const numericId = Number(billId);

  /* Trạng thái «detail» được cập nhật qua «setDetail». K03418 · Nơi đặt lại gồm fetchDetail, handleSubmitConfirmation. */
  const [detail, setDetail] = useState<TenantBillDetail | null>(null);
  /* Trạng thái «loading» được cập nhật qua «setLoading». K03419 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. Nơi đặt lại gồm fetchDetail. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «error» được cập nhật qua «setError». K03420 · Nơi đặt lại gồm fetchDetail. */
  const [error, setError] = useState<string | null>(null);

  /* Trạng thái «copiedKey» được cập nhật qua «setCopiedKey». K03421 · Nơi đặt lại gồm handleCopy. */
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  /* Trạng thái «qrBusy» được cập nhật qua «setQrBusy». K03422 · Nơi đặt lại gồm handleSaveQr, handleShareQr. */
  const [qrBusy, setQrBusy] = useState(false);

  /* Trạng thái «showProofForm» được cập nhật qua «setShowProofForm». K03423 · Nơi đặt lại gồm handleSubmitConfirmation. */
  const [showProofForm, setShowProofForm] = useState(false);
  /* Trạng thái «proofAmount» được cập nhật qua «setProofAmount». K03424 · Nơi đặt lại gồm fetchDetail. */
  const [proofAmount, setProofAmount] = useState('');
  /* Trạng thái «proofNote» được cập nhật qua «setProofNote». K03425 · Nơi đặt lại gồm handleSubmitConfirmation. */
  const [proofNote, setProofNote] = useState('');
  /* Trạng thái «proofImage» được cập nhật qua «setProofImage». K03426 · Nơi đặt lại gồm pickImage, handleSubmitConfirmation. */
  const [proofImage, setProofImage] = useState<string | null>(null);
  /* Trạng thái «proofIdempotencyKey» được cập nhật qua «setProofIdempotencyKey». K03427 · Nơi đặt lại gồm handleSubmitConfirmation. */
  const [proofIdempotencyKey, setProofIdempotencyKey] = useState(() => makeIdempotencyKey());
  /* Trạng thái «submitting» được cập nhật qua «setSubmitting». K03428 · Ban đầu false. true là đang gửi biểu mẫu, false là biểu mẫu không trong lượt gửi. Nơi đặt lại gồm handleSubmitConfirmation. */
  const [submitting, setSubmitting] = useState(false);
  /* Trạng thái «reloadTick» được cập nhật qua «setReloadTick» trong «TenantBillDetailScreen». */
  const [reloadTick, setReloadTick] = useState(0);
  useRealtimeResource(['invoice.*'],event=>{
    if(event.type==='foreground'||Number(event.resourceId)===numericId)setReloadTick(value=>value+1);
  },Number.isSafeInteger(numericId)&&numericId>0);

  /* Hiệu ứng liên quan đến «Number.isSafeInteger», «setError», «setLoading» khi phụ thuộc thay đổi, gồm «numericId», «reloadTick». Hàm trả về phụ trách dọn dẹp. K03431 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isSafeInteger(numericId) || numericId <= 0», «active», «!token».
     * Điểm gọi chính gồm «tokenStore.get», «fetchTenantBillDetail».
     * Các lời gọi cập nhật gồm «setError», «setLoading», «setDetail», «setProofAmount».
     * Xử lý lỗi qua «Error», «err».
     * Điểm gọi trong mã gồm «TenantBillDetailScreen».
     * H03927 được tham chiếu từ TenantBillDetailScreen.
     */
    async function fetchDetail() {
      if (!Number.isSafeInteger(numericId) || numericId <= 0) {
        if (active) {
          setError('Mã phiếu thu không hợp lệ.');
          setLoading(false);
        }
        return;
      }
      try {
        const token = await tokenStore.get();
        if (!token) throw new Error('Vui lòng đăng nhập để xem chi tiết phiếu thu.');
        const data = await fetchTenantBillDetail(numericId, token, controller.signal);
        if (active && !controller.signal.aborted) {
          setDetail(data);
          setProofAmount(data.summary.outstanding);
          setError(null);
        }
      } catch (err) {
        if (active && !controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Không thể tải chi tiết phiếu thu.');
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchDetail();
    return () => {
      active = false;
      controller.abort();
    };
  }, [numericId, reloadTick]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!value», «prev === key».
   * Nhận «value: string | null | undefined», «key: string», «label: string» từ bên gọi.
   * Điểm gọi chính gồm «copyPaymentText», «Alert.alert», «label.toLowerCase».
   * Các lời gọi cập nhật gồm «setCopiedKey», «setTimeout».
   * Xử lý lỗi qua «catch».
   * H03928 nhận thao tác từ E03810, E03811, E03812.
   */
  const handleCopy = async (value: string | null | undefined, key: string, label: string) => {
    if (!value) return;
    try {
      await copyPaymentText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(prev => (prev === key ? null : prev)), 1600);
    } catch {
      Alert.alert('Không thể sao chép', `Vui lòng sao chép thủ công ${label.toLowerCase()}.`);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!qr?.qrDataUrl || qrBusy», «err instanceof Error».
   * Điểm gọi chính gồm «saveQrImageToGallery», «Alert.alert».
   * Các lời gọi cập nhật gồm «setQrBusy».
   * Xử lý lỗi qua «err».
   * H03929 nhận thao tác từ E03808.
   */
  const handleSaveQr = async () => {
    const qr = detail?.paymentQr;
    if (!qr?.qrDataUrl || qrBusy) return;
    setQrBusy(true);
    try {
      const code = qr.transferContent || detail?.summary.billCode || 'nesthub';
      await saveQrImageToGallery(qr.qrDataUrl, `vietqr-${code}.png`);
      Alert.alert('Đã lưu mã QR', 'Ảnh mã VietQR đã được lưu vào thư viện ảnh trên thiết bị.');
    } catch (err) {
      Alert.alert('Chưa lưu được ảnh QR', err instanceof Error ? err.message : 'Vui lòng thử lại.');
    } finally {
      setQrBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!qr?.qrDataUrl || qrBusy», «err instanceof Error».
   * Điểm gọi chính gồm «formatTenantVnd», «shareQrImage», «Alert.alert».
   * Các lời gọi cập nhật gồm «setQrBusy».
   * Xử lý lỗi qua «err».
   * H03930 nhận thao tác từ E03809.
   */
  const handleShareQr = async () => {
    const qr = detail?.paymentQr;
    if (!qr?.qrDataUrl || qrBusy) return;
    setQrBusy(true);
    try {
      const code = qr.transferContent || detail?.summary.billCode || 'nesthub';
      const msg = `Chuyển khoản ${formatTenantVnd(qr.amount)} tới ${qr.bankName || qr.bankCode} - STK ${qr.accountNumber} (${qr.accountHolder}). Nội dung: ${code}`;
      await shareQrImage(qr.qrDataUrl, `vietqr-${code}.png`, msg);
    } catch (err) {
      Alert.alert('Chưa chia sẻ được', err instanceof Error ? err.message : 'Vui lòng thử lại.');
    } finally {
      setQrBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!res.canceled && res.assets[0]?.base64».
   * Điểm gọi chính gồm «ImagePicker.launchImageLibraryAsync».
   * Các lời gọi cập nhật gồm «setProofImage».
   * H03931 nhận thao tác từ E03817.
   */
  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      base64: true,
    });
    if (!res.canceled && res.assets[0]?.base64) {
      const mime = res.assets[0].mimeType || 'image/jpeg';
      setProofImage(`data:${mime};base64,${res.assets[0].base64}`);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!detail || submitting», «!digits || BigInt(digits) <= 0n», «BigInt(digits) > BigInt(detail.summary.outstanding)».
   * Điểm gọi chính gồm «proofAmount.replace», «BigInt», «Alert.alert», «tokenStore.get», «submitTenantPaymentConfirmation», «slice».
   * Các lời gọi cập nhật gồm «setSubmitting», «setDetail», «setShowProofForm», «setProofNote», «setProofImage», «setProofIdempotencyKey».
   * Xử lý lỗi qua «Error», «err».
   * H03932 nhận thao tác từ E03819.
   */
  const handleSubmitConfirmation = async () => {
    if (!detail || submitting) return;
    const digits = proofAmount.replace(/[^\d]/g, '');
    if (!digits || BigInt(digits) <= 0n) {
      Alert.alert('Số tiền không hợp lệ', 'Vui lòng nhập số tiền chuyển khoản lớn hơn 0.');
      return;
    }
    if (BigInt(digits) > BigInt(detail.summary.outstanding)) {
      Alert.alert('Vượt quá số tiền còn thiếu', 'Số tiền xác nhận không thể lớn hơn số tiền còn phải thanh toán.');
      return;
    }
    setSubmitting(true);
    try {
      const token = await tokenStore.get();
      if (!token) throw new Error('Phiên đăng nhập đã hết hạn.');
      const controller = new AbortController();
      const updated = await submitTenantPaymentConfirmation(
        detail.summary.id,
        {
          amount: digits,
          paidOn: new Date().toISOString().slice(0, 10),
          reportedPaymentAt: new Date().toISOString(),
          note: proofNote.trim() || null,
          proofImageData: proofImage,
          idempotencyKey: proofIdempotencyKey,
        },
        token,
        controller.signal
      );
      setDetail(updated);
      setShowProofForm(false);
      setProofNote('');
      setProofImage(null);
      setProofIdempotencyKey(makeIdempotencyKey());
      Alert.alert(
        'Đã gửi yêu cầu xác nhận',
        'Yêu cầu đã được gửi tới chủ trọ. Hóa đơn chỉ chuyển sang Đã thanh toán sau khi chủ trọ kiểm tra giao dịch thực tế.'
      );
    } catch (err) {
      Alert.alert('Chưa gửi được', err instanceof Error ? err.message : 'Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const sData = detail?.summary;
  const snap = detail?.utilitySnapshot;
  const display = detail?.paymentDisplay;
  const isCancelled = sData?.status === 'CANCELLED';
  const hasDebt = sData ? !isCancelled && BigInt(sData.outstanding) > 0n : false;
  const allowsTransfer = display?.allowedPaymentMethods !== 'CASH';
  const showQrBlock = hasDebt && allowsTransfer && Boolean(detail?.paymentQr?.bankConfigured);
  const isUploadedQr = detail?.paymentQr?.setupMethod === 'UPLOADED_QR';
  const qrWarning = display?.warningMessage || detail?.paymentQr?.warningMessage || null;

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <Pressable style={s.backBtn} /* onPress của Pressable chuyển tới router.back. E03806. */ onPress={() => router.back()} accessibilityLabel="Quay lại">
          <Feather name="arrow-left" size={20} color={c.forestInk} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>{sData ? `Hóa đơn ${sData.billCode}` : 'Chi tiết hóa đơn'}</Text>
          {sData && (
            <Text style={s.subtitle}>
              {sData.propertyName} · Phòng {sData.roomNumber} · Tháng {formatTenantMonth(sData.month)}
            </Text>
          )}
        </View>
      </View>

      {loading ? (
        <View style={s.center}>
          <ActivityIndicator color={c.primary} />
          <Text style={s.muted}>Đang tải chi tiết hóa đơn…</Text>
        </View>
      ) : error || !detail || !sData ? (
        <View style={s.center}>
          <Text style={s.errorText}>{error || 'Không tìm thấy hóa đơn.'}</Text>
          <Pressable
            style={[s.secondaryBtn, { flex: 0, paddingHorizontal: 18 }]}
            /* hiển thị phụ thuộc nhánh của error || !detail || !sData · cập nhật qua setLoading, setError, setReloadTick. E03807. */ onPress={() => {
              setLoading(true);
              setError(null);
              setReloadTick(t => t + 1);
            }}
          >
            <Text style={s.secondaryBtnText}>Thử tải lại</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={s.body}>
          {/* SUMMARY */}
          <View style={s.card}>
            <View style={s.rowBetween}>
              <Text style={s.cardLabel}>
                {sData.kind === 'UTILITIES' ? 'Hóa đơn điện nước bổ sung' : 'Hóa đơn tiền phòng'}
              </Text>
              <Text style={[s.statusPill, sData.status === 'PAID' ? s.statusPaid : s.statusUnpaid]}>
                {TENANT_BILL_STATUS_LABELS[sData.status] || sData.status}
              </Text>
            </View>
            <View style={s.rowBetween}>
              <Text style={s.cardLabel}>Hạn thanh toán</Text>
              <Text style={[s.cardVal, sData.overdue && { color: '#B91C1C' }]}>
                {formatTenantDate(sData.dueDate)}
                {sData.overdue ? ' (Quá hạn)' : ''}
              </Text>
            </View>
            <View style={s.divider} />
            <View style={s.rowBetween}>
              <Text style={s.cardLabel}>Tổng tiền</Text>
              <Text style={s.cardValBold}>{formatTenantVnd(sData.totalAmount)}</Text>
            </View>
            <View style={s.rowBetween}>
              <Text style={s.cardLabel}>Đã thanh toán</Text>
              <Text style={[s.cardValBold, { color: '#059669' }]}>{formatTenantVnd(sData.paidAmount)}</Text>
            </View>
            <View style={s.rowBetween}>
              <Text style={s.cardLabelBold}>Còn phải thu</Text>
              <Text style={[s.cardValBig, { color: hasDebt ? '#087E70' : '#059669' }]}>
                {formatTenantVnd(sData.outstanding)}
              </Text>
            </View>
          </View>

          {/* DYNAMIC VIETQR PAYMENT CARD (TASK-FIRST ON MOBILE!) */}
          {!hasDebt ? (
            <View style={s.paidBanner}>
              <Feather name="check-circle" size={18} color="#047857" />
              <Text style={s.paidBannerText}>Hóa đơn đã thanh toán đủ — Không còn mã VietQR đang hoạt động.</Text>
            </View>
          ) : showQrBlock && detail.paymentQr ? (
            <View style={s.card}>
              <View style={s.rowBetween}>
                <Text style={s.sectionTitle}>
                  {isUploadedQr ? 'Mã QR nhận tiền của chủ trọ' : 'Chuyển khoản VietQR'}
                </Text>
                <Text style={[s.statusPill, s.statusNeutral]}>Xác nhận thủ công</Text>
              </View>

              {(display?.showQr ?? true) && detail.paymentQr.qrDataUrl ? (
                <>
                  <View style={s.qrWrap}>
                    <Image source={{ uri: detail.paymentQr.qrDataUrl }} style={s.qrImg} />
                  </View>
                  <View style={s.actionRow}>
                    <Pressable
                      style={s.secondaryBtn}
                      disabled={qrBusy}
                      /* khóa khi qrBusy · hiển thị phụ thuộc nhánh của (display?.showQr ?? true) && detail.paymentQr.qrDataUrl · xét !qr?.qrDataUrl || qrBusy · cập nhật qua setQrBusy. E03808 → H03929. */ onPress={() => void handleSaveQr()}
                      accessibilityLabel="Lưu ảnh mã QR"
                    >
                      <Feather name="download" size={15} color="#183B34" />
                      <Text style={s.secondaryBtnText}>Lưu ảnh QR</Text>
                    </Pressable>
                    <Pressable
                      style={s.secondaryBtn}
                      disabled={qrBusy}
                      /* khóa khi qrBusy · hiển thị phụ thuộc nhánh của (display?.showQr ?? true) && detail.paymentQr.qrDataUrl · xét !qr?.qrDataUrl || qrBusy · cập nhật qua setQrBusy. E03809 → H03930. */ onPress={() => void handleShareQr()}
                      accessibilityLabel="Chia sẻ mã QR"
                    >
                      <Feather name="share-2" size={15} color="#183B34" />
                      <Text style={s.secondaryBtnText}>Chia sẻ QR</Text>
                    </Pressable>
                  </View>
                </>
              ) : null}

              {(display?.showBankInformation ?? true) && (
                <>
                  {(detail.paymentQr.bankName || detail.paymentQr.bankCode) ? (
                    <View style={s.copyRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={s.cardLabel}>Ngân hàng</Text>
                        <Text style={s.cardValBold}>{detail.paymentQr.bankName || detail.paymentQr.bankCode}</Text>
                      </View>
                    </View>
                  ) : null}

                  {detail.paymentQr.accountHolder ? (
                    <View style={s.copyRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={s.cardLabel}>Tên người thụ hưởng</Text>
                        <Text style={s.cardValBold}>{detail.paymentQr.accountHolder}</Text>
                      </View>
                    </View>
                  ) : null}

                  {detail.paymentQr.accountNumber ? (
                    <View style={s.copyRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={s.cardLabel}>Số tài khoản</Text>
                        <Text style={s.monoVal}>{detail.paymentQr.accountNumber}</Text>
                      </View>
                      <Pressable
                        style={s.copyChip}
                        /* hiển thị phụ thuộc nhánh của detail.paymentQr.accountNumber · xét !value · cập nhật qua setCopiedKey, setTimeout. E03810 → H03928. */ onPress={() => void handleCopy(detail.paymentQr?.accountNumber, 'acc', 'Số tài khoản')}
                        accessibilityLabel="Sao chép số tài khoản"
                      >
                        <Feather name={copiedKey === 'acc' ? 'check' : 'copy'} size={14} color="#087E70" />
                        <Text style={s.copyChipText}>{copiedKey === 'acc' ? 'Đã chép' : 'Sao chép'}</Text>
                      </Pressable>
                    </View>
                  ) : null}
                </>
              )}

              <View style={s.copyRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.cardLabel}>Số tiền còn phải thu</Text>
                  <Text style={[s.cardValBold, { color: '#087E70' }]}>{formatTenantVnd(detail.paymentQr.amount)}</Text>
                </View>
                <Pressable
                  style={s.copyChip}
                  /* hiển thị phụ thuộc nhánh của showQrBlock && detail.paymentQr · xét !value · cập nhật qua setCopiedKey, setTimeout. E03811 → H03928. */ onPress={() => void handleCopy(detail.paymentQr?.amount, 'amt', 'Số tiền')}
                  accessibilityLabel="Sao chép số tiền"
                >
                  <Feather name={copiedKey === 'amt' ? 'check' : 'copy'} size={14} color="#087E70" />
                  <Text style={s.copyChipText}>{copiedKey === 'amt' ? 'Đã chép' : 'Sao chép'}</Text>
                </Pressable>
              </View>

              {(display?.showTransferContent ?? true) && detail.paymentQr.transferContent ? (
                <View style={s.copyRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.cardLabel}>Nội dung chuyển khoản gợi ý</Text>
                    <Text style={s.monoVal}>{detail.paymentQr.transferContent}</Text>
                  </View>
                  <Pressable
                    style={s.copyChip}
                    /* hiển thị phụ thuộc nhánh của (display?.showTransferContent ?? true) && detail.paymentQr.transferContent · xét !value · cập nhật qua setCopiedKey, setTimeout. E03812 → H03928. */ onPress={() => void handleCopy(detail.paymentQr?.transferContent, 'memo', 'Nội dung chuyển khoản')}
                    accessibilityLabel="Sao chép nội dung chuyển khoản"
                  >
                    <Feather name={copiedKey === 'memo' ? 'check' : 'copy'} size={14} color="#087E70" />
                    <Text style={s.copyChipText}>{copiedKey === 'memo' ? 'Đã chép' : 'Sao chép'}</Text>
                  </Pressable>
                </View>
              ) : null}

              {qrWarning ? (
                <View style={s.warnBox}>
                  <Feather name="alert-triangle" size={14} color="#B45309" />
                  <Text style={s.warnText}>{qrWarning}</Text>
                </View>
              ) : null}

              {display?.paymentInstruction ? <Text style={s.lineSub}>{display.paymentInstruction}</Text> : null}
              {display?.paymentNote ? <Text style={s.noteText}>{display.paymentNote}</Text> : null}
            </View>
          ) : null}

          {/* LINE ITEMS */}
          <View style={s.card}>
            <Text style={s.sectionTitle}>Chi tiết các khoản thu</Text>

            {BigInt(detail.rentAmount) > 0n && (
              <View style={s.lineItem}>
                <View style={{ flex: 1 }}>
                  <Text style={s.lineTitle}>Tiền phòng</Text>
                  {detail.rentFrom && detail.rentThrough && (
                    <Text style={s.lineSub}>
                      {formatTenantDate(detail.rentFrom)} – {formatTenantDate(detail.rentThrough)}
                    </Text>
                  )}
                </View>
                <Text style={s.lineAmount}>{formatTenantVnd(detail.rentAmount)}</Text>
              </View>
            )}

            {detail.includesElectricity && (
              <View style={s.lineItem}>
                <View style={{ flex: 1 }}>
                  <Text style={s.lineTitle}>Tiền điện</Text>
                  {snap?.includesElectricity && snap.electricityStart != null && (
                    <Text style={s.lineSub}>
                      {snap.electricityStart} → {snap.electricityEnd} kWh ({snap.electricityConsumption} kWh × {formatTenantVnd(snap.electricityRate)}/kWh)
                    </Text>
                  )}
                </View>
                <Text style={s.lineAmount}>{formatTenantVnd(detail.electricityAmount)}</Text>
              </View>
            )}

            {detail.includesWater && (
              <View style={s.lineItem}>
                <View style={{ flex: 1 }}>
                  <Text style={s.lineTitle}>Tiền nước</Text>
                  {snap?.includesWater && (
                    <Text style={s.lineSub}>
                      {WATER_MODE_TEXT[snap.waterMode || ''] || 'Tiền nước'}:{' '}
                      {snap.waterMode === 'METER'
                        ? `${snap.waterStart} → ${snap.waterEnd} m³ (${snap.waterConsumption} m³ × ${formatTenantVnd(snap.waterRate)}/m³)`
                        : snap.waterMode === 'PER_PERSON'
                          ? `${snap.occupantCount ?? 0} người × ${formatTenantVnd(snap.waterRate)}/người`
                          : `${formatTenantVnd(snap.waterRate)}/tháng`}
                    </Text>
                  )}
                </View>
                <Text style={s.lineAmount}>{formatTenantVnd(detail.waterAmount)}</Text>
              </View>
            )}

            {detail.charges.map((ch, idx) => (
              <View key={`${ch.label}-${idx}`} style={s.lineItem}>
                <Text style={[s.lineTitle, { flex: 1 }]}>{ch.label}</Text>
                <Text style={s.lineAmount}>{formatTenantVnd(ch.amount)}</Text>
              </View>
            ))}
          </View>

          {/* PAYMENT CONFIRMATION ("Tôi đã chuyển khoản") */}
          {hasDebt && (
            <View style={s.card}>
              <Text style={s.sectionTitle}>Xác nhận thanh toán</Text>
              {detail.hostContact && (
                <Text style={s.lineSub}>
                  Chủ trọ: {detail.hostContact.name}
                  {detail.hostContact.phone ? ` · ${detail.hostContact.phone}` : ''}
                </Text>
              )}

              {!showProofForm ? (
                <View style={s.actionRow}>
                  {detail.hostContact?.phone && (
                    <Pressable
                      style={s.secondaryBtn}
                      /* hiển thị phụ thuộc detail.hostContact?.phone. E03813. */ onPress={() => void Linking.openURL(`tel:${detail.hostContact?.phone}`)}
                    >
                      <Feather name="phone" size={15} color="#183B34" />
                      <Text style={s.secondaryBtnText}>Gọi chủ trọ</Text>
                    </Pressable>
                  )}
                  <Pressable
                    style={s.primaryBtn}
                    /* hiển thị phụ thuộc nhánh của !showProofForm · cập nhật qua setProofIdempotencyKey, setShowProofForm. E03814 → H03925. */ onPress={() => {
                      setProofIdempotencyKey(makeIdempotencyKey());
                      setShowProofForm(true);
                    }}
                  >
                    <Feather name="check-circle" size={15} color="#FFFFFF" />
                    <Text style={s.primaryBtnText}>Tôi đã thanh toán</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={s.formWrap}>
                  <Text style={s.disclaimer}>
                    Thao tác này chỉ gửi yêu cầu xác nhận tới chủ trọ, không tự động đánh dấu Đã thanh toán. Chủ trọ sẽ kiểm tra sao kê ngân hàng và xác nhận cho bạn.
                  </Text>
                  <Text style={s.inputLabel}>Số tiền đã chuyển (đ)</Text>
                  <TextInput
                    style={s.input}
                    keyboardType="numeric"
                    value={proofAmount}
                    /* hiển thị phụ thuộc nhánh của !showProofForm · cập nhật qua setProofAmount. E03815. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setProofAmount}
                  />
                  <Text style={s.inputLabel}>Ghi chú / Mã giao dịch (không bắt buộc)</Text>
                  <TextInput
                    style={s.input}
                    placeholder="Ví dụ: Đã chuyển khoản qua VCB..."
                    value={proofNote}
                    /* «Ví dụ: Đã chuyển khoản qua VCB...» · hiển thị phụ thuộc nhánh của !showProofForm · cập nhật qua setProofNote. E03816. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setProofNote}
                  />
                  <Pressable style={s.secondaryBtn} /* hiển thị phụ thuộc nhánh của !showProofForm · xét !res.canceled && res.assets[0]?.base64 · cập nhật qua setProofImage. E03817 → H03931. */ onPress={() => void pickImage()}>
                    <Feather name="image" size={15} color="#183B34" />
                    <Text style={s.secondaryBtnText}>
                      {proofImage ? 'Đổi ảnh biên lai' : 'Đính kèm ảnh biên lai (tùy chọn)'}
                    </Text>
                  </Pressable>
                  {proofImage && <Image source={{ uri: proofImage }} style={s.previewImg} />}
                  <View style={s.actionRow}>
                    <Pressable style={s.secondaryBtn} disabled={submitting} /* khóa khi submitting · hiển thị phụ thuộc nhánh của !showProofForm · cập nhật qua setShowProofForm. E03818. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setShowProofForm(false)}>
                      <Text style={s.secondaryBtnText}>Hủy</Text>
                    </Pressable>
                    <Pressable style={s.primaryBtn} disabled={submitting} /* khóa khi submitting · hiển thị phụ thuộc nhánh của !showProofForm · xét !detail || submitting · cập nhật qua setSubmitting, setDetail, setShowProofForm. E03819 → H03932. */ onPress={() => void handleSubmitConfirmation()}>
                      <Text style={s.primaryBtnText}>{submitting ? 'Đang gửi…' : 'Gửi xác nhận'}</Text>
                    </Pressable>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* SUBMITTED CONFIRMATION REQUESTS */}
          {detail.paymentProofs?.length > 0 && (
            <View style={s.card}>
              <Text style={s.sectionTitle}>Yêu cầu xác nhận đã gửi ({detail.paymentProofs.length})</Text>
              {detail.paymentProofs.map(p => {
                const badge = PROOF_STATUS_TEXT[p.status] || PROOF_STATUS_TEXT.PENDING;
                return (
                  <View key={p.id} style={s.lineItem}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.lineTitle}>{formatTenantVnd(p.amount)}</Text>
                      <Text style={s.lineSub}>Ngày chuyển: {formatTenantDate(p.paidOn)}</Text>
                      {p.reviewNote ? <Text style={s.lineSub}>Phản hồi: {p.reviewNote}</Text> : null}
                    </View>
                    <Text style={[s.statusPill, { backgroundColor: badge.bg, color: badge.fg }]}>{badge.label}</Text>
                  </View>
                );
              })}
            </View>
          )}

          {/* CONFIRMED PAYMENT HISTORY */}
          <View style={s.card}>
            <Text style={s.sectionTitle}>Lịch sử thanh toán ({detail.payments.length})</Text>
            {detail.payments.length === 0 ? (
              <Text style={s.lineSub}>Chưa có giao dịch nào được chủ trọ xác nhận.</Text>
            ) : (
              detail.payments.map(p => (
                <View key={p.id} style={s.lineItem}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.lineTitle}>+{formatTenantVnd(p.amount)}</Text>
                    <Text style={s.lineSub}>
                      {formatTenantDate(p.paidOn)} · {TENANT_PAYMENT_METHOD_LABELS[p.method] || p.method}
                      {p.note ? ` · ${p.note}` : ''}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F9F8' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E2E8E5' },
  backBtn: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#F1F5F3', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 17, fontWeight: '700', color: '#183B34' },
  subtitle: { fontSize: 12.5, color: '#647D77', marginTop: 2 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  muted: { fontSize: 13, color: '#647D77' },
  errorText: { fontSize: 14, color: '#B91C1C', textAlign: 'center' },
  body: { padding: 16, gap: 14, paddingBottom: 36 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#E2E8E5', gap: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#183B34' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardLabel: { fontSize: 13, color: '#647D77' },
  cardLabelBold: { fontSize: 14.5, fontWeight: '700', color: '#183B34' },
  cardVal: { fontSize: 13.5, fontWeight: '600', color: '#183B34' },
  cardValBold: { fontSize: 14.5, fontWeight: '700', color: '#183B34' },
  cardValBig: { fontSize: 18, fontWeight: '800' },
  monoVal: { fontSize: 15, fontWeight: '700', color: '#183B34', letterSpacing: 0.4, marginTop: 1 },
  divider: { height: 1, backgroundColor: '#E2E8E5', marginVertical: 4 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, fontSize: 12, fontWeight: '700', overflow: 'hidden' },
  statusPaid: { backgroundColor: '#ECFDF5', color: '#047857' },
  statusUnpaid: { backgroundColor: '#FFFBEB', color: '#B45309' },
  statusNeutral: { backgroundColor: '#EEF8F6', color: '#087E70' },
  paidBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0', borderRadius: 12, padding: 14 },
  paidBannerText: { flex: 1, fontSize: 13.5, fontWeight: '600', color: '#047857' },
  copyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#F1F5F3' },
  copyChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8, backgroundColor: '#EEF8F6', borderWidth: 1, borderColor: '#B8E3DC', minHeight: 34 },
  copyChipText: { fontSize: 12.5, fontWeight: '700', color: '#087E70' },
  warnBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A', borderRadius: 10, padding: 10, marginTop: 4 },
  warnText: { flex: 1, fontSize: 12, color: '#92400E', lineHeight: 17 },
  noteText: { fontSize: 12, color: '#647D77', lineHeight: 17 },
  lineItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#F1F5F3' },
  lineTitle: { fontSize: 14, fontWeight: '600', color: '#183B34' },
  lineSub: { fontSize: 12.5, color: '#647D77', marginTop: 2, lineHeight: 18 },
  lineAmount: { fontSize: 14, fontWeight: '700', color: '#183B34' },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  primaryBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#087E70', minHeight: 44, paddingVertical: 11, borderRadius: 10 },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  secondaryBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#F1F5F3', minHeight: 44, paddingVertical: 11, borderRadius: 10 },
  secondaryBtnText: { color: '#183B34', fontWeight: '600', fontSize: 13.5 },
  formWrap: { gap: 8, marginTop: 4 },
  disclaimer: { fontSize: 12, color: '#3E5B55', backgroundColor: '#F7F9F8', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8E5' },
  inputLabel: { fontSize: 12.5, fontWeight: '600', color: '#183B34' },
  input: { borderWidth: 1, borderColor: '#C8D5CF', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: '#183B34', backgroundColor: '#FFFFFF' },
  previewImg: { width: '100%', height: 160, borderRadius: 10, resizeMode: 'contain', backgroundColor: '#F1F5F3' },
  qrWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 10, backgroundColor: '#F7F9F8', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8E5' },
  qrImg: { width: 210, height: 210, resizeMode: 'contain' },
});
