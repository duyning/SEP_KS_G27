import { Feather } from '@expo/vector-icons';
import { type Href, router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authColors as c } from '@/components/auth/tokens';
import { useAuth } from '@/context/auth-context';
import { tokenStore } from '@/services/auth';
import {useRealtimeResource} from '@/hooks/use-realtime-resource';
import {
  TENANT_BILL_STATUS_LABELS,
  TENANT_INVOICE_TYPE_LABELS,
  fetchTenantBills,
  fetchTenantBillDetail,
  formatTenantDate,
  formatTenantMonth,
  formatTenantVnd,
  type TenantBillSummary,
  type TenantInvoiceType,
} from '@/services/tenant-billing';

type TabKey = 'unpaid' | 'paid' | 'history';
type TypeFilterKey = 'ALL' | 'RENT_AND_SERVICE' | 'UTILITIES';

export default function TenantBillsScreen() {
  const { user } = useAuth();
  const [tab, setTab] = useState<TabKey>('unpaid');
  const [typeFilter, setTypeFilter] = useState<TypeFilterKey>('ALL');
  const [bills, setBills] = useState<TenantBillSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (isRefresh = false) => {
      if (!user) {
        setBills([]);
        setLoading(false);
        return;
      }
      const controller = new AbortController();
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        const token = await tokenStore.get();
        if (!token) throw new Error('Vui lòng đăng nhập lại để xem phiếu thu.');
        const data = await fetchTenantBills(token, controller.signal);
        setBills(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Chưa tải được danh sách phiếu thu.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user]
  );

  useFocusEffect(
    useCallback(() => {
      void load(false);
    }, [load])
  );
  useRealtimeResource(['invoice.*'],event=>{
    if(event.type==='foreground'){void load(true);return;}
    const id=Number(event.resourceId);if(!Number.isSafeInteger(id)||id<1)return;
    const controller=new AbortController();
    void tokenStore.get().then(token=>token?fetchTenantBillDetail(id,token,controller.signal):null).then(detail=>{
      if(detail)setBills(previous=>previous.some(row=>row.id===id)?previous.map(row=>row.id===id?detail.summary:row):[detail.summary,...previous]);
    }).catch(()=>{});
  },Boolean(user));

  const typeScoped = useMemo(() => {
    if (typeFilter === 'ALL') return bills;
    return bills.filter(b => {
      const t: TenantInvoiceType = b.invoiceType || (b.kind === 'UTILITIES' ? 'UTILITIES' : 'RENT_AND_SERVICE');
      return t === typeFilter;
    });
  }, [bills, typeFilter]);
  const unpaid = useMemo(() => typeScoped.filter(b => b.status !== 'PAID' && b.status !== 'CANCELLED'), [typeScoped]);
  const paid = useMemo(() => typeScoped.filter(b => b.status === 'PAID'), [typeScoped]);
  const visible = tab === 'unpaid' ? unpaid : tab === 'paid' ? paid : typeScoped;

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <Pressable style={s.backBtn} onPress={() => router.back()} accessibilityLabel="Quay lại">
          <Feather name="arrow-left" size={20} color={c.forestInk} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>Hóa đơn &amp; thanh toán</Text>
          <Text style={s.subtitle}>Theo dõi tiền phòng, dịch vụ và điện nước riêng biệt</Text>
        </View>
      </View>

      {/* Invoice type filter pills */}
      <View style={[s.tabs, { paddingBottom: 6, borderBottomWidth: 0 }]}>
        {(
          [
            ['ALL', 'Tất cả'],
            ['RENT_AND_SERVICE', 'Phòng & dịch vụ'],
            ['UTILITIES', 'Điện & nước'],
          ] as const
        ).map(([key, label]) => (
          <Pressable
            key={key}
            style={[s.tab, typeFilter === key && s.tabActive]}
            onPress={() => setTypeFilter(key)}
          >
            <Text style={[s.tabText, typeFilter === key && s.tabTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={[s.tabs, { paddingTop: 6 }]}>
        {(
          [
            ['unpaid', `Cần thanh toán (${unpaid.length})`],
            ['paid', `Đã thanh toán (${paid.length})`],
            ['history', `Lịch sử (${typeScoped.length})`],
          ] as const
        ).map(([key, label]) => (
          <Pressable
            key={key}
            style={[s.tab, tab === key && s.tabActive]}
            onPress={() => setTab(key)}
          >
            <Text style={[s.tabText, tab === key && s.tabTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} tintColor={c.primary} />}
      >
        {loading ? (
          <View style={s.center}>
            <ActivityIndicator color={c.primary} />
            <Text style={s.muted}>Đang tải phiếu thu…</Text>
          </View>
        ) : error ? (
          <View style={s.errorBox}>
            <Text style={s.errorText}>{error}</Text>
            <Pressable style={s.retryBtn} onPress={() => void load(false)}>
              <Text style={s.retryText}>Thử lại</Text>
            </Pressable>
          </View>
        ) : visible.length === 0 ? (
          <View style={s.empty}>
            <Feather name="check-circle" size={32} color={c.primary} />
            <Text style={s.emptyTitle}>
              {tab === 'unpaid' ? 'Không có phiếu thu cần thanh toán' : 'Chưa có phiếu thu nào'}
            </Text>
            <Text style={s.muted}>Khi chủ trọ gửi phiếu thu cho phòng của bạn, phiếu sẽ hiển thị tại đây.</Text>
          </View>
        ) : (
          visible.map(bill => (
            <Pressable
              key={bill.id}
              style={[s.card, bill.overdue && s.cardOverdue]}
              onPress={() => router.push(`/bills/${bill.id}` as Href)}
            >
              <View style={s.cardHead}>
                <View style={{ flex: 1 }}>
                  <Text style={s.code}>
                    {bill.billCode} · {TENANT_INVOICE_TYPE_LABELS[bill.invoiceType || (bill.kind === 'UTILITIES' ? 'UTILITIES' : 'RENT_AND_SERVICE')]} · Kỳ {formatTenantMonth(bill.month)}
                  </Text>
                  <Text style={s.cardTitle}>{bill.propertyName} · Phòng {bill.roomNumber}</Text>
                  <Text style={s.meta}>Hạn thanh toán: {formatTenantDate(bill.dueDate)}</Text>
                </View>
                <View style={[s.badge, bill.status === 'PAID' ? s.badgePaid : bill.overdue ? s.badgeOverdue : s.badgeUnpaid]}>
                  <Text style={[s.badgeText, bill.status === 'PAID' ? s.badgeTextPaid : bill.overdue ? s.badgeTextOverdue : s.badgeTextUnpaid]}>
                    {bill.overdue ? 'Quá hạn' : TENANT_BILL_STATUS_LABELS[bill.status] || bill.status}
                  </Text>
                </View>
              </View>

              <View style={s.amounts}>
                <View style={s.amountCol}>
                  <Text style={s.amountLabel}>Tổng tiền</Text>
                  <Text style={s.amountValue}>{formatTenantVnd(bill.totalAmount)}</Text>
                </View>
                <View style={s.amountCol}>
                  <Text style={s.amountLabel}>Đã thu</Text>
                  <Text style={[s.amountValue, { color: '#059669' }]}>{formatTenantVnd(bill.paidAmount)}</Text>
                </View>
                <View style={s.amountCol}>
                  <Text style={s.amountLabel}>Còn thiếu</Text>
                  <Text style={[s.amountValue, { color: bill.status === 'PAID' ? '#059669' : '#DC2626' }]}>
                    {formatTenantVnd(bill.outstanding)}
                  </Text>
                </View>
              </View>

              {bill.pendingProofCount > 0 && (
                <Text style={s.proofNote}>Đang chờ chủ trọ xác nhận {bill.pendingProofCount} minh chứng chuyển khoản</Text>
              )}
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  backBtn: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
  subtitle: { fontSize: 12.5, color: '#64748B', marginTop: 2 },
  tabs: { flexDirection: 'row', gap: 8, padding: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: '#F1F5F9', alignItems: 'center' },
  tabActive: { backgroundColor: '#0D9488' },
  tabText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  tabTextActive: { color: '#FFFFFF' },
  list: { padding: 16, gap: 12 },
  center: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  muted: { fontSize: 13, color: '#64748B', textAlign: 'center' },
  errorBox: { backgroundColor: '#FEF2F2', borderRadius: 12, padding: 16, gap: 10, borderWidth: 1, borderColor: '#FECACA' },
  errorText: { color: '#B91C1C', fontSize: 13.5 },
  retryBtn: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, backgroundColor: '#0D9488' },
  retryText: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
  empty: { paddingVertical: 48, paddingHorizontal: 24, alignItems: 'center', gap: 8, backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0' },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#E2E8F0', gap: 12 },
  cardOverdue: { borderColor: '#FCA5A5' },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  code: { fontSize: 12, fontWeight: '700', color: '#0D9488' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginTop: 2 },
  meta: { fontSize: 12.5, color: '#64748B', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgePaid: { backgroundColor: '#ECFDF5' },
  badgeUnpaid: { backgroundColor: '#FFFBEB' },
  badgeOverdue: { backgroundColor: '#FEF2F2' },
  badgeText: { fontSize: 11.5, fontWeight: '700' },
  badgeTextPaid: { color: '#047857' },
  badgeTextUnpaid: { color: '#B45309' },
  badgeTextOverdue: { color: '#B91C1C' },
  amounts: { flexDirection: 'row', backgroundColor: '#F8FAFC', borderRadius: 10, padding: 10, gap: 8 },
  amountCol: { flex: 1 },
  amountLabel: { fontSize: 11, color: '#64748B' },
  amountValue: { fontSize: 13.5, fontWeight: '700', color: '#0F172A', marginTop: 2 },
  proofNote: { fontSize: 12, color: '#B45309', fontWeight: '500' },
});
