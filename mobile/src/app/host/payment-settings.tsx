import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  RefreshControl,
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
  createHostBankAccount,
  fetchHostBankAccounts,
  fetchSupportedBanks,
  setDefaultHostBankAccount,
  uploadHostPaymentQrImage,
  type BankDirectoryItem,
  type HostBankAccountListResponse,
  type HostBankAccountSummary,
  type PaymentSetupMethod,
} from '@/services/host-payment-settings';

function accountTitle(acc: HostBankAccountSummary): string {
  if (acc.setupMethod === 'UPLOADED_QR') {
    if (acc.nickname) return acc.nickname;
    if (acc.bankShortName || acc.bankName) return `${acc.bankShortName || acc.bankName} (Ảnh QR)`;
    return 'Ảnh mã QR nhận tiền';
  }
  return `${acc.bankShortName || acc.bankName || 'Ngân hàng'}${acc.nickname ? ` · ${acc.nickname}` : ''}`;
}

export default function HostPaymentSettingsMobileScreen() {
  const [data, setData] = useState<HostBankAccountListResponse | null>(null);
  const [banks, setBanks] = useState<BankDirectoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [setupMethod, setSetupMethod] = useState<PaymentSetupMethod>('MANUAL_ACCOUNT');
  const [bankQuery, setBankQuery] = useState('');
  const [selectedBin, setSelectedBin] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [nickname, setNickname] = useState('');
  const [qrImageId, setQrImageId] = useState('');
  const [qrPreviewUri, setQrPreviewUri] = useState<string | null>(null);
  const [qrUploading, setQrUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function fetchAll() {
      try {
        const token = await tokenStore.get();
        if (!token) throw new Error('Vui lòng đăng nhập lại.');
        const [accRes, bankRes] = await Promise.all([
          fetchHostBankAccounts(token, controller.signal),
          fetchSupportedBanks(token, controller.signal),
        ]);
        if (active && !controller.signal.aborted) {
          setData(accRes);
          setBanks(bankRes);
          setError(null);
        }
      } catch (err) {
        if (active && !controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Không thể tải thiết lập thanh toán.');
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    void fetchAll();
    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadTick]);

  const triggerReload = (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    setReloadTick(t => t + 1);
  };

  const resetForm = () => {
    setSetupMethod('MANUAL_ACCOUNT');
    setBankQuery('');
    setSelectedBin('');
    setAccountNumber('');
    setAccountHolder('');
    setNickname('');
    setQrImageId('');
    setQrPreviewUri(null);
  };

  const handlePickQrImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.9,
    });
    if (res.canceled || !res.assets[0]?.uri) return;
    const asset = res.assets[0];
    setQrUploading(true);
    try {
      const token = await tokenStore.get();
      if (!token) throw new Error('Phiên đăng nhập đã hết hạn.');
      const controller = new AbortController();
      const uploaded = await uploadHostPaymentQrImage(
        {
          uri: asset.uri,
          name: asset.fileName || 'payment-qr.png',
          type: asset.mimeType || 'image/png',
        },
        token,
        controller.signal
      );
      setQrImageId(uploaded.assetId);
      setQrPreviewUri(uploaded.qrImageDataUrl || asset.uri);
    } catch (err) {
      Alert.alert('Không thể tải ảnh mã QR', err instanceof Error ? err.message : 'Vui lòng chọn ảnh PNG, JPG hoặc WEBP tối đa 5 MB.');
    } finally {
      setQrUploading(false);
    }
  };

  const handleCreate = async () => {
    const cleanAcc = accountNumber.replace(/\s+/g, '');
    if (setupMethod === 'UPLOADED_QR') {
      if (!qrImageId) {
        Alert.alert('Thiếu ảnh mã QR', 'Vui lòng tải lên ảnh mã QR nhận tiền.');
        return;
      }
    } else if (!selectedBin || !/^[A-Za-z0-9]{4,32}$/.test(cleanAcc) || accountHolder.trim().length < 2) {
      Alert.alert('Thiếu thông tin', 'Vui lòng chọn ngân hàng, nhập số tài khoản hợp lệ và tên chủ tài khoản.');
      return;
    }

    setSaving(true);
    try {
      const token = await tokenStore.get();
      if (!token) throw new Error('Phiên đăng nhập đã hết hạn.');
      const controller = new AbortController();
      await createHostBankAccount(
        {
          setupMethod,
          bankBin: selectedBin || null,
          accountNumber: cleanAcc || null,
          accountHolder: accountHolder.trim() ? accountHolder.trim().toUpperCase() : null,
          nickname: nickname.trim() || null,
          qrImageId: setupMethod === 'UPLOADED_QR' ? qrImageId : null,
          setAsDefault: (data?.accounts.length ?? 0) === 0,
        },
        token,
        controller.signal
      );
      setAddOpen(false);
      resetForm();
      triggerReload(true);
      Alert.alert('Thành công', 'Đã thêm thông tin nhận tiền.');
    } catch (err) {
      Alert.alert('Không thể thêm tài khoản', err instanceof Error ? err.message : 'Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (id: number) => {
    try {
      const token = await tokenStore.get();
      if (!token) throw new Error('Phiên đăng nhập đã hết hạn.');
      const controller = new AbortController();
      await setDefaultHostBankAccount(id, token, controller.signal);
      triggerReload(true);
      Alert.alert('Đã cập nhật', 'Đã đặt làm tài khoản nhận tiền mặc định.');
    } catch (err) {
      Alert.alert('Lỗi', err instanceof Error ? err.message : 'Không thể đặt làm mặc định.');
    }
  };

  const filteredBanks = banks.filter(b => {
    const q = bankQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      b.shortName.toLowerCase().includes(q) ||
      b.bankCode.toLowerCase().includes(q) ||
      b.name.toLowerCase().includes(q) ||
      b.bin.includes(q)
    );
  });

  const isUploadedQr = setupMethod === 'UPLOADED_QR';

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <Pressable style={s.backBtn} onPress={() => router.back()} accessibilityLabel="Quay lại">
          <Feather name="arrow-left" size={20} color={c.forestInk} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>Thiết lập thanh toán</Text>
          <Text style={s.subtitle}>Quản lý tài khoản &amp; ảnh QR nhận tiền trực tiếp</Text>
        </View>
        <Pressable style={s.addBtn} onPress={() => setAddOpen(true)} accessibilityLabel="Thêm tài khoản nhận tiền">
          <Feather name="plus" size={18} color="#FFFFFF" />
        </Pressable>
      </View>

      {loading && !data ? (
        <View style={s.center}>
          <ActivityIndicator color={c.primary} />
          <Text style={s.muted}>Đang tải danh sách tài khoản…</Text>
        </View>
      ) : error ? (
        <View style={s.center}>
          <Text style={s.errorText}>{error}</Text>
          <Pressable style={s.secondaryBtn} onPress={() => triggerReload(false)}>
            <Text style={s.secondaryBtnText}>Thử lại</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={s.body}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => triggerReload(true)} />}
        >
          {data && (
            <View style={s.kpiRow}>
              <View style={s.kpiCard}>
                <Text style={s.kpiLabel}>Tài khoản</Text>
                <Text style={s.kpiVal}>{data.summary.totalAccounts}</Text>
              </View>
              <View style={s.kpiCard}>
                <Text style={s.kpiLabel}>Nhà đã có TK</Text>
                <Text style={[s.kpiVal, { color: '#047857' }]}>{data.summary.propertiesWithAccount}</Text>
              </View>
              <View style={s.kpiCard}>
                <Text style={s.kpiLabel}>Chưa thiết lập</Text>
                <Text style={[s.kpiVal, { color: data.summary.propertiesWithoutAccount > 0 ? '#B45309' : '#183B34' }]}>
                  {data.summary.propertiesWithoutAccount}
                </Text>
              </View>
            </View>
          )}

          {data?.accounts.length === 0 ? (
            <View style={s.card}>
              <Text style={s.cardTitle}>Chưa có tài khoản nhận tiền</Text>
              <Text style={s.muted}>
                Thêm tài khoản ngân hàng (tự động tạo VietQR động) hoặc tải lên ảnh mã QR của bạn để nhận tiền trực tiếp từ người thuê.
              </Text>
              <Pressable style={s.primaryBtn} onPress={() => setAddOpen(true)}>
                <Text style={s.primaryBtnText}>Thêm tài khoản</Text>
              </Pressable>
            </View>
          ) : (
            data?.accounts.map(acc => (
              <View key={acc.id} style={s.card}>
                <View style={s.rowBetween}>
                  <Text style={s.cardTitle}>{accountTitle(acc)}</Text>
                  <Text style={[s.pill, acc.defaultAccount ? s.pillPrimary : s.pillNeutral]}>
                    {acc.defaultAccount ? 'Mặc định' : acc.status === 'ACTIVE' ? 'Hoạt động' : 'Ngừng dùng'}
                  </Text>
                </View>
                <Text style={s.muted}>
                  Hình thức: {acc.setupMethod === 'UPLOADED_QR' ? 'Ảnh mã QR tải lên' : 'Thông tin tài khoản (VietQR động)'}
                </Text>
                {acc.accountHolder ? <Text style={s.holderText}>{acc.accountHolder}</Text> : null}
                {acc.maskedAccountNumber ? <Text style={s.monoText}>{acc.maskedAccountNumber}</Text> : null}
                {acc.status === 'ACTIVE' && !acc.defaultAccount && (
                  <Pressable style={s.secondaryBtn} onPress={() => void handleSetDefault(acc.id)}>
                    <Text style={s.secondaryBtnText}>Đặt làm mặc định</Text>
                  </Pressable>
                )}
              </View>
            ))
          )}
        </ScrollView>
      )}

      <Modal visible={addOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setAddOpen(false)}>
        <SafeAreaView style={s.safe}>
          <View style={s.header}>
            <Text style={s.title}>Thêm tài khoản nhận tiền</Text>
            <Pressable style={s.backBtn} onPress={() => setAddOpen(false)} accessibilityLabel="Đóng">
              <Feather name="x" size={18} color={c.forestInk} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={s.body}>
            <View style={s.methodRow}>
              <Pressable
                style={[s.methodBtn, !isUploadedQr && s.methodBtnActive]}
                onPress={() => setSetupMethod('MANUAL_ACCOUNT')}
              >
                <Text style={[s.methodText, !isUploadedQr && s.methodTextActive]}>Nhập tài khoản</Text>
              </Pressable>
              <Pressable
                style={[s.methodBtn, isUploadedQr && s.methodBtnActive]}
                onPress={() => setSetupMethod('UPLOADED_QR')}
              >
                <Text style={[s.methodText, isUploadedQr && s.methodTextActive]}>Tải ảnh mã QR</Text>
              </Pressable>
            </View>

            {isUploadedQr && (
              <View style={s.qrUploadBox}>
                <Pressable style={s.secondaryBtn} disabled={qrUploading} onPress={() => void handlePickQrImage()}>
                  <Text style={s.secondaryBtnText}>
                    {qrUploading ? 'Đang tải ảnh QR…' : qrPreviewUri ? 'Thay ảnh mã QR' : 'Chọn ảnh mã QR (PNG/JPG/WEBP)'}
                  </Text>
                </Pressable>
                {qrPreviewUri ? <Image source={{ uri: qrPreviewUri }} style={s.qrThumb} /> : null}
                <Text style={s.warnSmall}>
                  Lưu ý: Ảnh mã QR có thể chứa số tiền cố định mà hệ thống không thể tự động điều chỉnh theo từng hóa đơn.
                </Text>
              </View>
            )}

            <Text style={s.label}>
              Tìm ngân hàng {isUploadedQr ? '(không bắt buộc)' : '*'}
            </Text>
            <TextInput
              style={s.input}
              placeholder="VCB, MB, Techcombank..."
              value={bankQuery}
              onChangeText={setBankQuery}
            />
            <View style={s.bankList}>
              {filteredBanks.slice(0, 6).map(b => (
                <Pressable
                  key={b.bin}
                  style={[s.bankItem, selectedBin === b.bin && s.bankItemSelected]}
                  onPress={() => setSelectedBin(selectedBin === b.bin && isUploadedQr ? '' : b.bin)}
                >
                  <Text style={s.bankItemText}>
                    {b.shortName} ({b.bankCode}) · BIN {b.bin}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={s.label}>
              Số tài khoản (giữ số 0 đầu) {isUploadedQr ? '(không bắt buộc)' : '*'}
            </Text>
            <TextInput
              style={s.input}
              placeholder="Ví dụ: 001234567890"
              value={accountNumber}
              onChangeText={t => setAccountNumber(t.replace(/[^A-Za-z0-9]/g, ''))}
            />

            <Text style={s.label}>
              Tên chủ tài khoản {isUploadedQr ? '(không bắt buộc)' : '*'}
            </Text>
            <TextInput
              style={s.input}
              placeholder="NGUYEN VAN A"
              value={accountHolder}
              onChangeText={t => setAccountHolder(t.toUpperCase())}
            />

            <Text style={s.label}>Tên gợi nhớ (không bắt buộc)</Text>
            <TextInput
              style={s.input}
              placeholder="Ví dụ: TK thu tiền nhà Hòa Lạc"
              value={nickname}
              onChangeText={setNickname}
            />

            <Pressable style={s.primaryBtn} disabled={saving || qrUploading} onPress={() => void handleCreate()}>
              <Text style={s.primaryBtnText}>{saving ? 'Đang lưu…' : 'Lưu tài khoản'}</Text>
            </Pressable>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F9F8' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E2E8E5' },
  backBtn: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#F1F5F3', alignItems: 'center', justifyContent: 'center' },
  addBtn: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#087E70', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 17, fontWeight: '700', color: '#183B34' },
  subtitle: { fontSize: 12.5, color: '#647D77', marginTop: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  body: { padding: 16, gap: 12, paddingBottom: 32 },
  kpiRow: { flexDirection: 'row', gap: 10 },
  kpiCard: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E2E8E5', gap: 4 },
  kpiLabel: { fontSize: 11.5, color: '#647D77' },
  kpiVal: { fontSize: 19, fontWeight: '800', color: '#183B34' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 15, borderWidth: 1, borderColor: '#E2E8E5', gap: 6 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#183B34', flex: 1 },
  holderText: { fontSize: 13.5, fontWeight: '600', color: '#183B34' },
  monoText: { fontSize: 14, fontWeight: '700', color: '#3E5B55', letterSpacing: 0.4 },
  muted: { fontSize: 12.5, color: '#647D77', lineHeight: 18 },
  errorText: { fontSize: 14, color: '#B91C1C', textAlign: 'center' },
  pill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, fontSize: 11.5, fontWeight: '700', overflow: 'hidden' },
  pillPrimary: { backgroundColor: '#EEF8F6', color: '#087E70' },
  pillNeutral: { backgroundColor: '#F1F5F3', color: '#647D77' },
  methodRow: { flexDirection: 'row', gap: 8 },
  methodBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: '#C8D5CF', backgroundColor: '#FFFFFF', alignItems: 'center' },
  methodBtnActive: { borderColor: '#087E70', backgroundColor: '#EEF8F6' },
  methodText: { fontSize: 13.5, fontWeight: '600', color: '#647D77' },
  methodTextActive: { color: '#087E70', fontWeight: '700' },
  qrUploadBox: { gap: 8, padding: 12, borderRadius: 12, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8E5' },
  qrThumb: { width: 170, height: 170, alignSelf: 'center', resizeMode: 'contain', borderRadius: 10 },
  warnSmall: { fontSize: 12, color: '#92400E', lineHeight: 17 },
  primaryBtn: { backgroundColor: '#087E70', minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, marginTop: 6 },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  secondaryBtn: { backgroundColor: '#F1F5F3', minHeight: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, marginTop: 4 },
  secondaryBtnText: { color: '#183B34', fontWeight: '600', fontSize: 13.5 },
  label: { fontSize: 13, fontWeight: '600', color: '#183B34', marginTop: 4 },
  input: { borderWidth: 1, borderColor: '#C8D5CF', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: '#183B34', backgroundColor: '#FFFFFF' },
  bankList: { gap: 6 },
  bankItem: { padding: 10, borderRadius: 9, borderWidth: 1, borderColor: '#E2E8E5', backgroundColor: '#FFFFFF' },
  bankItemSelected: { borderColor: '#087E70', backgroundColor: '#EEF8F6' },
  bankItemText: { fontSize: 13.5, fontWeight: '600', color: '#183B34' },
});
