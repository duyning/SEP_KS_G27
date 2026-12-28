/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý nhà trọ.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «motion.ts», «accommodations.ts».
 * Được tham chiếu từ «[roomTypeId].tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «GalleryPhoto», «PropertyImageGallery».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * property-image-gallery.tsx · F01091 · docs/modules/M05.md.
 */
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { authColors as c } from '@/components/auth/tokens';
import { resolveImageUrl } from '@/services/accommodations';
import { useReducedMotionPreference } from '@/constants/motion';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «full», «failed», «reduceMotion».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState», «useReducedMotionPreference», «resolveImageUrl».
 * Trả về cây giao diện cho React render.
 */
function GalleryPhoto({ url, caption, width, height, full }: { url: string; caption?: string; width: number; height: number; full: boolean }) {
  /* Trạng thái «failed» được cập nhật qua «setFailed». */
  const [failed, setFailed] = useState(false);
  const reduceMotion = useReducedMotionPreference();
  return <View style={{ width, height, justifyContent: 'center', alignItems: 'center', backgroundColor: full ? '#142D29' : c.softMint }}>
    {failed ? <View style={styles.placeholder}><Feather name="image" size={32} color={c.textMuted} /><Text style={styles.placeholderText}>Không thể tải ảnh</Text></View> : <Image source={{ uri: resolveImageUrl(url)! }} accessibilityLabel={caption || 'Ảnh phòng trọ'} contentFit={full ? 'contain' : 'cover'} style={{ width: '100%', height: '100%' }} cachePolicy="memory-disk" transition={reduceMotion ? 0 : 180} /* hiển thị phụ thuộc nhánh của failed · cập nhật qua setFailed. E05777. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setFailed(true)} />}
  </View>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!valid.length», «reduceMotion».
 * Nhận «{ photos }: { photos: { url: string caption?: string }[] }» từ bên gọi.
 * Điểm gọi chính gồm «useWindowDimensions», «useSafeAreaInsets», «useState», «useReducedMotionPreference», «values», «map».
 * Trả về cây giao diện cho React render.
 */
export function PropertyImageGallery({ photos }: { photos: { url: string; caption?: string }[] }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const fullHeight = Math.max(100, height - insets.top - insets.bottom - 48);
  /* Trạng thái «index» được cập nhật qua «setIndex». */
  const [index, setIndex] = useState(0);
  /* Trạng thái «fullscreen» được cập nhật qua «setFullscreen». */
  const [fullscreen, setFullscreen] = useState(false);
  /* Trạng thái «fullIndex» được cập nhật qua «setFullIndex». */
  const [fullIndex, setFullIndex] = useState(0);
  const reduceMotion = useReducedMotionPreference();
  const valid = [...new Map(photos.filter(photo => photo.url).map(photo => [photo.url, photo])).values()];
  if (!valid.length) return <View style={[styles.empty, { height: width * 0.78 }]}><Feather name="image" size={36} color={c.textMuted} /><Text style={styles.placeholderText}>Chưa có hình ảnh</Text></View>;
  return <>
    <View style={{ height: width * 0.78, backgroundColor: c.softMint }}>
      <FlatList key={width} data={valid} horizontal pagingEnabled initialScrollIndex={Math.min(index, valid.length - 1)} getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })} showsHorizontalScrollIndicator={false} keyExtractor={photo => photo.url}
        /* cập nhật qua setIndex. E05778. */ onMomentumScrollEnd={event => setIndex(Math.round(event.nativeEvent.contentOffset.x / width))}
        renderItem={({ item, index: photoIndex }) => <AnimatedPressable style={{ width, height: width * 0.78 }} haptic="none" accessibilityLabel="Mở ảnh toàn màn hình" /* cập nhật qua setFullIndex, setFullscreen. E05779. */ onPress={() => { setFullIndex(photoIndex); setFullscreen(true); }}><GalleryPhoto url={item.url} caption={item.caption} width={width} height={width * 0.78} full={false} /></AnimatedPressable>} />
      <View style={styles.counter}><Text style={styles.counterText}>{Math.min(index + 1, valid.length)} / {valid.length}</Text></View>
    </View>
    <Modal visible={fullscreen} animationType={reduceMotion ? 'none' : 'fade'} /* cập nhật qua setFullscreen. E05780. Setter cục bộ, xem effect khi giá trị đổi. */ onRequestClose={() => setFullscreen(false)}>
      {fullscreen && <SafeAreaView style={styles.full}>
        <View style={styles.fullHeader}><Text style={styles.counterText}>{fullIndex + 1} / {valid.length}</Text><AnimatedPressable style={styles.close} accessibilityLabel="Đóng ảnh" /* hiển thị phụ thuộc fullscreen · cập nhật qua setFullscreen. E05781. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setFullscreen(false)}><Feather name="x" size={24} color="white" /></AnimatedPressable></View>
        <FlatList key={width} data={valid} horizontal pagingEnabled initialScrollIndex={Math.min(fullIndex, valid.length - 1)} getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })} keyExtractor={photo => photo.url}
          /* hiển thị phụ thuộc fullscreen · cập nhật qua setFullIndex. E05782. */ onMomentumScrollEnd={event => setFullIndex(Math.round(event.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => <GalleryPhoto url={item.url} caption={item.caption} width={width} height={fullHeight} full />} />
      </SafeAreaView>}
    </Modal>
  </>;
}
const styles = StyleSheet.create({
  empty: { alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: c.softMint },
  placeholder: { alignItems: 'center', gap: 12 }, placeholderText: { color: c.textSecondary, fontSize: 14 },
  counter: { position: 'absolute', right: 20, bottom: 18, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: 'rgba(20,45,41,0.75)', borderRadius: 99 },
  counterText: { fontSize: 13, fontWeight: '600', color: 'white' },
  full: { flex: 1, backgroundColor: c.forestInk }, fullHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 }, close: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});

