/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Màn hình hoặc route cho loại.
 * Phụ thuộc nội bộ gồm «tokens.ts», «favorite-header-button.tsx», «animated-pressable.tsx», «home-feedback-states.tsx», «room-card.tsx», «property-image-gallery.tsx», «auth-context.tsx».
 * Điểm đọc đầu tiên gồm «Section», «Description», «Amenities», «RoomDetailScreen», «RoomDetailContent», «back», «openUrl».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * [roomTypeId].tsx · F00989 · docs/modules/M05.md. Mở qua /rooms/[roomTypeId]. Kiểm tra layout và phiên theo màn hình.
 */
import { Feather, Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Alert, Linking, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { authColors as c } from '@/components/auth/tokens';
import { FAVORITE_HEART_RED } from '@/components/favorites/favorite-header-button';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { HomeErrorState, HomeSkeleton } from '@/components/home/home-feedback-states';
import { RoomCard } from '@/components/home/room-card';
import { PropertyImageGallery } from '@/components/listings/property-image-gallery';
import { useAuth } from '@/context/auth-context';
import { useListingFavorites } from '@/hooks/use-listing-favorites';
import { AccommodationDetail, AMENITY_LABELS, fetchAccommodationDetail, formatPriceVND } from '@/services/accommodations';
import { AMENITIES, formatPublicPropertyRules } from '@/services/property-registration';
import { waterCalculationUnit } from '@/services/room-utilities';

const publicAmenityLabels = { ...Object.fromEntries(AMENITIES), ...AMENITY_LABELS };

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ title, children }: { title: string children: ReactNode }» từ bên gọi.
 */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return <View style={styles.section}><Text style={styles.sectionTitle}>{title}</Text>{children}</View>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «canExpand && !expanded», «expanded».
 * Nhận «{ text }: { text: string }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «text.split».
 * Trả về cây giao diện cho React render.
 */
function Description({ text }: { text: string }) {
  /* Trạng thái «expanded» được cập nhật qua «setExpanded». K04042 · Ban đầu false. true là mở rộng, false là thu gọn. Nơi đặt lại gồm Amenities. */
  const [expanded, setExpanded] = useState(false);
  const canExpand = text.length > 180 || text.split('\n').length > 4;
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.body} numberOfLines={canExpand && !expanded ? 4 : undefined}>{text}</Text>
      {canExpand && (
        <AnimatedPressable /* hiển thị phụ thuộc canExpand · cập nhật qua setExpanded. E04431. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setExpanded(value => !value)}>
          <Text style={styles.link}>{expanded ? 'Thu gọn' : 'Xem thêm'}</Text>
        </AnimatedPressable>
      )}
    </View>
  );
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «expanded».
 * Nhận «{ values }: { values: string[] }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «map», «unique.slice».
 * Trả về cây giao diện cho React render.
 */
function Amenities({ values }: { values: string[] }) {
  /* Trạng thái «expanded» được cập nhật qua «setExpanded». K04043 · Ban đầu false. true là mở rộng, false là thu gọn. Nơi đặt lại gồm Description. */
  const [expanded, setExpanded] = useState(false);
  const unique = [...new Set(values)];
  return <View style={{ gap: 12 }}><View style={styles.amenities}>{(expanded ? unique : unique.slice(0, 6)).map(value => <View key={value} style={styles.amenity}><Feather name="check" size={16} color={c.primary} /><Text style={styles.amenityText}>{publicAmenityLabels[value] || value}</Text></View>)}</View>{unique.length > 6 && <AnimatedPressable /* hiển thị phụ thuộc unique.length > 6 · cập nhật qua setExpanded. E04432. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setExpanded(value => !value)}><Text style={styles.link}>{expanded ? 'Thu gọn' : `Xem tất cả ${unique.length} tiện ích`}</Text></AnimatedPressable>}</View>;
}
/*
 * Điểm gọi chính gồm «useLocalSearchParams», «Number».
 * Trả về cây giao diện cho React render.
 */
export default function RoomDetailScreen() {
  const params = useLocalSearchParams<{ propertyId: string; roomTypeId: string }>();
  const propertyId = Number(params.propertyId);
  const roomTypeId = Number(params.roomTypeId);
  return <RoomDetailContent key={`${propertyId}:${roomTypeId}`} propertyId={propertyId} roomTypeId={roomTypeId} />;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «err instanceof Error», «detail».
 * Nhận «{ propertyId, roomTypeId }: { propertyId: number roomTypeId: number }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [propertyId, roomTypeId, revision]».
 * Điểm gọi chính gồm «useSafeAreaInsets», «useAuth», «useState», «map», «useListingFavorites», «finally».
 * Các lời gọi cập nhật gồm «setDetail», «setError», «setLoading».
 * Trả về cây giao diện cho React render.
 */
function RoomDetailContent({ propertyId, roomTypeId }: { propertyId: number; roomTypeId: number }) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  /* Trạng thái «detail» được cập nhật qua «setDetail» trong «RoomDetailContent». */
  const [detail, setDetail] = useState<AccommodationDetail | null>(null);
  /* Trạng thái «error» được cập nhật qua «setError» trong «RoomDetailContent». */
  const [error, setError] = useState<string | null>(null);
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «RoomDetailContent». K04049 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «revision» được cập nhật qua «setRevision». */
  const [revision, setRevision] = useState(0);
  const allIds = [roomTypeId, ...(detail?.roomTypes || []).map(item => item.roomTypeId)];
  const { favorites, pendingFavorites, canFavorite, toggle } = useListingFavorites(allIds);
  /* Hiệu ứng liên quan đến «finally», «catch», «then» khi phụ thuộc thay đổi, gồm «propertyId», «roomTypeId», «revision». Hàm trả về phụ trách dọn dẹp. K04052 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    void fetchAccommodationDetail(propertyId, roomTypeId, controller.signal).then(value => {
      if (!controller.signal.aborted) setDetail(value);
    }).catch(err => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Không thể tải phòng.'); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [propertyId, roomTypeId, revision]);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «router.canGoBack()».
   * Điểm gọi chính gồm «router.canGoBack», «router.back», «router.replace».
   * H04229 nhận thao tác từ E04433, E04434, E04436.
   */
  const back = () => { if (router.canGoBack()) router.back(); else router.replace('/home'); };
  /*
   * Điểm gọi chính gồm «Linking.openURL», «Alert.alert».
   * Nhận «url: string» từ bên gọi.
   * Xử lý lỗi qua «catch».
   * H04230 nhận thao tác từ E04439, E04440, E04441.
   */
  const openUrl = async (url: string) => {
    try { await Linking.openURL(url); } catch { Alert.alert('Không thể mở liên kết', 'Thiết bị chưa hỗ trợ ứng dụng này.'); }
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user», «!['USER', 'ROOM_HOST'].includes(user.role)».
   * Điểm gọi chính gồm «router.push», «encodeURIComponent», «includes», «Alert.alert», «String».
   * H04231 nhận thao tác từ E04445.
   */
  const startBooking = () => {
    const target = `/viewings/book?propertyId=${propertyId}&roomTypeId=${roomTypeId}`;
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(target)}`);
      return;
    }
    if (!['USER', 'ROOM_HOST'].includes(user.role)) {
      Alert.alert('Thông báo', 'Đặt lịch xem phòng dành cho tài khoản người thuê và chủ trọ.');
      return;
    }
    router.push({
      pathname: '/viewings/book',
      params: { propertyId: String(propertyId), roomTypeId: String(roomTypeId) },
    });
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!detail».
   * Điểm gọi chính gồm «Share.share», «formatPriceVND», «Alert.alert».
   * Xử lý lỗi qua «catch».
   * H04232 nhận thao tác từ E04437.
   */
  const share = async () => {
    if (!detail) return;
    try { await Share.share({ message: `${detail.summary.roomTypeName} · ${detail.summary.propertyName}\n${detail.summary.address || ''}\n${formatPriceVND(detail.summary.price)}` }); } catch { Alert.alert('Chưa thể chia sẻ', 'Vui lòng thử lại.'); }
  };
  const summary = detail?.summary;
  const otherTypes = (detail?.roomTypes || []).filter(item => item.roomTypeId !== roomTypeId);
  const fees: [string, number | undefined, string][] = detail ? [
    ['Đặt cọc', detail.deposit, ''],
    ['Điện', detail.electricityPrice, ' / kWh'], ['Nước', detail.waterPrice, ` / ${waterCalculationUnit(detail.summary.waterCalculationMethod)}`],
    ['Internet', detail.internetPrice, ' / phòng / tháng'], ['Dịch vụ', detail.servicePrice, ' / tháng'],
  ] : [];
  const roomAmenities = [...new Set(detail?.amenities || [])];
  const commonAmenities = [...new Set(detail?.propertyAmenities || [])].filter(value => !roomAmenities.includes(value));
  const publicRules = formatPublicPropertyRules(detail?.selectedRules, detail?.rules);
  /*
   * Điểm gọi chính gồm «replace», «value.trim».
   * Nhận «value?: string» từ bên gọi.
   * Điểm gọi trong mã gồm «RoomDetailContent».
   * H04233 được tham chiếu từ RoomDetailContent.
   */
  const normalizeDescription = (value?: string) => value?.trim().replace(/\s+/g, ' ') || '';
  const propertyDescription = normalizeDescription(detail?.propertyDescription) !== normalizeDescription(detail?.description) ? detail?.propertyDescription : undefined;
  const shortAddress = summary?.address?.split(',').map(part => part.trim()).filter(Boolean).slice(-2).join(', ');
  return <View style={styles.screen}>
    {loading ? <SafeAreaView style={{ flex: 1 }}><AnimatedPressable style={styles.back} /* hiển thị phụ thuộc nhánh của loading · xét router.canGoBack(). E04433 → H04229. */ onPress={back} accessibilityLabel="Quay lại"><Feather name="arrow-left" size={22} color={c.forestInk} /></AnimatedPressable><HomeSkeleton /></SafeAreaView> : error || !detail || !summary ? <SafeAreaView style={{ flex: 1 }}><AnimatedPressable style={styles.back} /* hiển thị phụ thuộc nhánh của error || !detail || !summary · xét router.canGoBack(). E04434 → H04229. */ onPress={back} accessibilityLabel="Quay lại"><Feather name="arrow-left" size={22} color={c.forestInk} /></AnimatedPressable><HomeErrorState errorMessage={error || 'Không tìm thấy phòng.'} /* hiển thị phụ thuộc nhánh của error || !detail || !summary · cập nhật qua setLoading, setError, setRevision. E04435. */ onRetry={() => { setLoading(true); setError(null); setRevision(value => value + 1); }} /></SafeAreaView> : <>
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={{ paddingBottom: 24 }}>
        <View>
          <PropertyImageGallery photos={detail.gallery || []} />
          <View style={[styles.overlay, { top: insets.top + 8 }]} pointerEvents="box-none">
            <AnimatedPressable style={styles.circle} /* hiển thị phụ thuộc nhánh của error || !detail || !summary · xét router.canGoBack(). E04436 → H04229. */ onPress={back} accessibilityLabel="Quay lại"><Feather name="arrow-left" size={22} color={c.forestInk} /></AnimatedPressable>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <AnimatedPressable style={styles.circle} /* hiển thị phụ thuộc nhánh của error || !detail || !summary · xét !detail. E04437 → H04232. */ onPress={share} accessibilityLabel="Chia sẻ phòng"><Feather name="share-2" size={20} color={c.forestInk} /></AnimatedPressable>
              <AnimatedPressable style={[styles.circle, !canFavorite && { display: 'none' }]} disabled={Boolean(pendingFavorites[roomTypeId]) || !canFavorite} /* khóa khi Boolean(pendingFavorites[roomTypeId]) || !canFavorite · hiển thị phụ thuộc nhánh của error || !detail || !summary. E04438. */ onPress={() => toggle(roomTypeId)} accessibilityLabel={favorites[roomTypeId] ? 'Bỏ lưu phòng' : 'Lưu phòng'} accessibilityState={{ selected: Boolean(favorites[roomTypeId]), busy: Boolean(pendingFavorites[roomTypeId]) }}>{pendingFavorites[roomTypeId] ? <ActivityIndicator color={FAVORITE_HEART_RED} /> : <Ionicons name={favorites[roomTypeId] ? "heart" : "heart-outline"} size={21} color={favorites[roomTypeId] ? FAVORITE_HEART_RED : c.forestInk} />}</AnimatedPressable>
            </View>
          </View>
        </View>
        <View style={[styles.overview, { paddingLeft: Math.max(insets.left, 20), paddingRight: Math.max(insets.right, 20) }]}>
          <Text style={styles.eyebrow}>LOẠI PHÒNG · {summary.propertyName}</Text>
          <Text style={styles.title}>{summary.roomTypeName}</Text>
          {!!summary.address && <View style={styles.address}><Feather name="map-pin" size={16} color={c.primary} /><Text style={styles.subtitle}>{shortAddress}</Text></View>}
          <Text style={styles.price}>{formatPriceVND(summary.price)}</Text>
          <View style={styles.quickInfo}>
            {summary.areaSqm != null && <View style={styles.fact}><Feather name="maximize" size={18} color={c.primary} /><Text style={styles.factText}>{summary.areaSqm} m²</Text></View>}
            {detail.capacity != null && <View style={styles.fact}><Feather name="users" size={18} color={c.primary} /><Text style={styles.factText}>Tối đa {detail.capacity} người</Text></View>}
            <View style={styles.fact}><Feather name="home" size={18} color={c.primary} /><Text style={styles.factText}>{summary.availableRooms > 0 ? `Còn ${summary.availableRooms} phòng` : 'Hiện hết phòng'}</Text></View>
          </View>
          {summary.availabilityStale && <Text style={styles.subtitle}>Tình trạng phòng chưa được chủ trọ xác nhận gần đây. Vui lòng hỏi lại trước khi đến.</Text>}
        </View>
        {!!detail.description && <Section title="Giới thiệu loại phòng"><Description key={roomTypeId} text={detail.description} /></Section>}
        {!!propertyDescription && <Section title="Về nhà trọ"><Description key={propertyId} text={propertyDescription} /></Section>}
        {!!roomAmenities.length && <Section title="Tiện ích trong phòng"><Amenities values={roomAmenities} /></Section>}
        {!!commonAmenities.length && <Section title="Tiện ích chung"><Amenities values={commonAmenities} /></Section>}
        {fees.some(([, value]) => value != null && Number.isFinite(value)) && <Section title="Chi phí thuê">{fees.filter(([, value]) => value != null && Number.isFinite(value)).map(([label, value, unit]) => <View style={styles.fee} key={label}><Text style={styles.subtitle}>{label}</Text><Text style={styles.feeValue}>{new Intl.NumberFormat('vi-VN').format(value!)} đ{unit}</Text></View>)}</Section>}
        {!!summary.address && <Section title="Vị trí">{summary.address !== shortAddress && <Text style={styles.body}>{summary.address}</Text>}{!!detail.nearby && <Text style={styles.subtitle}>{detail.nearby}</Text>}{!!detail.mapUrl && /^https:\/\//.test(detail.mapUrl) && <AnimatedPressable style={styles.outline} /* hiển thị phụ thuộc !!detail.mapUrl && /^https:\/\//.test(detail.mapUrl). E04439 → H04230. */ onPress={() => openUrl(detail.mapUrl!)}><Feather name="map" size={18} color={c.primary} /><Text style={styles.link}>Xem trên bản đồ</Text><Feather name="external-link" size={15} color={c.primary} /></AnimatedPressable>}</Section>}
        {!!publicRules && <Section title="Nội quy nhà trọ"><Description text={publicRules} /></Section>}
        {!!detail.publicContact && <Section title="Thông tin chủ trọ"><View style={styles.host}><View style={styles.avatar}><Feather name="user" size={24} color={c.primary} /></View><View style={{ flex: 1 }}><Text style={styles.hostName}>{detail.publicContact.hostName || 'Liên hệ nhà trọ'}</Text><Text style={styles.subtitle}>Thông tin liên hệ được công khai</Text></View></View>{!!detail.publicContact.phone && <AnimatedPressable style={styles.outline} /* hiển thị phụ thuộc !!detail.publicContact.phone. E04440 → H04230. */ onPress={() => openUrl(`tel:${detail.publicContact!.phone}`)}><Feather name="phone" size={18} color={c.primary} /><Text style={styles.link}>{detail.publicContact.phone}</Text></AnimatedPressable>}{!!detail.publicContact.zaloPhone && <AnimatedPressable style={styles.outline} /* hiển thị phụ thuộc !!detail.publicContact.zaloPhone. E04441 → H04230. */ onPress={() => openUrl(`https://zalo.me/${detail.publicContact!.zaloPhone!.replace(/^\+84/, '0')}`)}><Feather name="message-circle" size={18} color={c.primary} /><Text style={styles.link}>Liên hệ qua Zalo</Text></AnimatedPressable>}</Section>}
        {!!otherTypes.length && <><View style={styles.section}><Text style={styles.sectionTitle}>Loại phòng khác cùng nhà trọ</Text><Text style={styles.subtitle}>Giá và tình trạng riêng cho từng loại phòng.</Text></View>{otherTypes.map(item => <RoomCard key={item.roomTypeId} item={item} variant="compact" isFavorite={Boolean(favorites[item.roomTypeId])} favoritePending={Boolean(pendingFavorites[item.roomTypeId])} favoriteEnabled={canFavorite} /* hiển thị phụ thuộc !!otherTypes.length. E04442. */ onToggleFavorite={toggle} /* hiển thị phụ thuộc !!otherTypes.length. E04443. */ onPressCard={room => router.push({ pathname: '/rooms/[roomTypeId]', params: { propertyId: room.propertyId, roomTypeId: room.roomTypeId } })} />)}</>}
      </ScrollView>
      <View style={[styles.bookingBar, { paddingBottom: Math.max(insets.bottom, 12), paddingLeft: Math.max(insets.left, 16), paddingRight: Math.max(insets.right, 16) }]}>
        {detail.publicContact?.phone ? (
          <AnimatedPressable
            style={styles.callSecondary}
            accessibilityRole="button"
            accessibilityLabel={`Gọi chủ trọ ${detail.publicContact.phone}`}
            /* hiển thị phụ thuộc nhánh của detail.publicContact?.phone. E04444 → H04230. */ onPress={() => openUrl(`tel:${detail.publicContact!.phone}`)}
          >
            <Feather name="phone" size={17} color={c.primary} />
            <Text style={styles.callSecondaryText}>Gọi chủ trọ</Text>
          </AnimatedPressable>
        ) : (
          <View style={{ flex: 0.9, minWidth: 108 }}>
            <Text style={styles.caption}>Giá thuê</Text>
            <Text style={styles.bottomPrice}>{formatPriceVND(summary.price)}</Text>
          </View>
        )}
        <AnimatedPressable
          style={styles.primary}
          accessibilityRole="button"
          accessibilityLabel="Đặt lịch xem phòng"
          /* hiển thị phụ thuộc nhánh của error || !detail || !summary · xét !user. E04445 → H04231. */ onPress={startBooking}
        >
          <Feather name="calendar" size={17} color="white" />
          <Text style={styles.primaryText}>Đặt lịch xem phòng</Text>
        </AnimatedPressable>
      </View>
    </>}
  </View>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.background }, overlay: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between' }, circle: { width: 44, height: 44, backgroundColor: c.surface, borderRadius: 22, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: c.border }, back: { margin: 20, width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  overview: { padding: 20, gap: 12 }, eyebrow: { color: c.primary, fontSize: 12, fontWeight: '700', lineHeight: 18, letterSpacing: 0.7 }, title: { color: c.forestInk, fontSize: 28, fontWeight: '800', lineHeight: 35, letterSpacing: -0.5 }, address: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' }, subtitle: { fontSize: 14, lineHeight: 22, color: c.textSecondary, flexShrink: 1 }, price: { fontSize: 25, color: c.primary, fontWeight: '800', lineHeight: 32 },
  quickInfo: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }, fact: { backgroundColor: c.softMint, padding: 12, flexDirection: 'row', gap: 8, borderRadius: 14, alignItems: 'center' }, factText: { color: c.forestInk, fontSize: 13, fontWeight: '600' },
  section: { marginHorizontal: 20, paddingVertical: 24, borderTopWidth: 1, borderTopColor: c.border, gap: 14 }, sectionTitle: { fontSize: 21, fontWeight: '700', color: c.forestInk, lineHeight: 28 }, body: { color: c.forestInk, fontSize: 15, lineHeight: 25 }, link: { color: c.primary, fontSize: 14, fontWeight: '700', paddingVertical: 8 },
  amenities: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }, amenity: { flexDirection: 'row', alignItems: 'center', gap: 8, width: '47%' }, amenityText: { flex: 1, color: c.forestInk, fontSize: 14, lineHeight: 22 }, fee: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, paddingVertical: 5 }, feeValue: { color: c.forestInk, fontSize: 14, lineHeight: 22, fontWeight: '600' },
  outline: { borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, borderRadius: 14, minHeight: 50, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }, host: { flexDirection: 'row', alignItems: 'center', gap: 12 }, avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: c.softMint, alignItems: 'center', justifyContent: 'center' }, hostName: { fontWeight: '700', fontSize: 16, color: c.forestInk },
  bookingBar: { paddingTop: 12, flexDirection: 'row', gap: 10, alignItems: 'center', borderTopWidth: 1, borderTopColor: c.border, backgroundColor: c.surface }, caption: { fontSize: 12, color: c.textSecondary, lineHeight: 18 }, bottomPrice: { fontSize: 16, lineHeight: 22, color: c.primary, fontWeight: '700' }, callSecondary: { borderWidth: 1.5, borderColor: c.primary, backgroundColor: c.softMint, borderRadius: 14, paddingHorizontal: 14, minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 }, callSecondaryText: { color: c.primary, fontSize: 14.5, fontWeight: '700' }, primary: { backgroundColor: c.primary, borderRadius: 14, paddingHorizontal: 16, minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, flex: 1 }, primaryText: { color: 'white', fontSize: 15, lineHeight: 20, fontWeight: '800', flexShrink: 1, textAlign: 'center' },
});







