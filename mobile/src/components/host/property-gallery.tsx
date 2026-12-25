/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý nhà trọ.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «motion.ts», «host-context.tsx», «accommodations.ts», «host-property.ts», «host.ts».
 * Được tham chiếu từ «property-detail-content.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PrivatePhoto», «HostPropertyGallery», «HostPropertyPhotoStrip», «PhotoViewer», «move».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * property-gallery.tsx · F01068 · docs/modules/M05.md.
 */
import { useRef, useState } from 'react';
import { FlatList, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { useHost } from '@/context/host-context';
import { getApiBase } from '@/services/accommodations';
import type { HostAttachment } from '@/services/host';
import { documentStatus } from '@/services/host-property';
import { authColors as c, authRadius, authSpacing } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { useReducedMotionPreference } from '@/constants/motion';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!photo || failed || !imageToken», «compact», «!photo».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useHost», «useState», «getApiBase».
 * Trả về cây giao diện cho React render.
 */
function PrivatePhoto({
  photo,
  contain = false,
  compact = false,
}: {
  photo?: HostAttachment;
  contain?: boolean;
  compact?: boolean;
}) {
  const { imageToken } = useHost();
  /* Trạng thái «failed» được cập nhật qua «setFailed». */
  const [failed, setFailed] = useState(false);
  /* Trạng thái «attempt» được cập nhật qua «setAttempt». */
  const [attempt, setAttempt] = useState(0);

  if (!photo || failed || !imageToken) {
    return (
      <View style={s.fallback}>
        <Feather name="image" size={compact ? 20 : 28} color={c.textSecondary} />
        {!compact && (
          <Text style={s.fallbackText}>
            {!photo
              ? 'Chưa có ảnh nhà trọ'
              : failed
              ? 'Không thể tải ảnh'
              : 'Đang xác nhận phiên xem ảnh…'}
          </Text>
        )}
        {!compact && photo && failed && (
          <AnimatedPressable
            style={s.retryBtn}
            /* hiển thị phụ thuộc !compact && photo && failed · cập nhật qua setAttempt, setFailed. E05242. */ onPress={() => {
              setAttempt(v => v + 1);
              setFailed(false);
            }}
            accessibilityLabel="Thử lại ảnh"
          >
            <Feather name="refresh-cw" size={13} color={c.primary} />
            <Text style={s.retryText}>Thử lại</Text>
          </AnimatedPressable>
        )}
      </View>
    );
  }

  return (
    <Image
      key={attempt}
      source={{
        uri: `${getApiBase()}/api/host/property/photos/${photo.documentId}`,
        headers: { Authorization: `Bearer ${imageToken}` },
      }}
      accessibilityLabel={photo.fileName ? `Ảnh nhà trọ ${photo.fileName}` : 'Ảnh nhà trọ'}
      contentFit={contain ? 'contain' : 'cover'}
      style={s.fullImage}
      cachePolicy="none"
      /* cập nhật qua setFailed. E05243. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setFailed(true)}
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «photos.length».
 * Nhận «{ photos, verified = false, }: { photos: HostAttachment[] verified?: boolean }» từ bên gọi.
 * Điểm gọi chính gồm «useState».
 * Trả về cây giao diện cho React render.
 */
export function HostPropertyGallery({
  photos,
  verified = false,
}: {
  photos: HostAttachment[];
  verified?: boolean;
}) {
  /* Trạng thái «viewerIndex» được cập nhật qua «setViewerIndex». K04536 · Nơi đặt lại gồm HostPropertyPhotoStrip. */
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  return (
    <>
      <View style={s.coverWrapper}>
        <AnimatedPressable
          scaleTo={0.99}
          disabled={!photos.length}
          accessibilityLabel={
            photos.length ? `Xem ảnh đại diện và tất cả ${photos.length} ảnh` : 'Chưa có ảnh nhà trọ'
          }
          style={s.cover}
          /* khóa khi !photos.length · cập nhật qua setViewerIndex. E05244. */ onPress={() => {
            if (photos.length > 0) setViewerIndex(0);
          }}
        >
          <PrivatePhoto key={photos[0]?.documentId || 'empty'} photo={photos[0]} />

          {verified && (
            <View style={s.verifiedBadge}>
              <Feather name="shield" size={12} color={c.primary} />
              <Text style={s.verifiedText}>Đã xác minh</Text>
            </View>
          )}

          {photos.length > 0 && (
            <View style={s.countPill}>
              <Feather name="grid" size={14} color={c.forestInk} />
              <Text style={s.countPillText}>Xem tất cả {photos.length} ảnh</Text>
            </View>
          )}
        </AnimatedPressable>
      </View>

      {viewerIndex !== null && photos.length > 0 && (
        <PhotoViewer
          photos={photos}
          initialIndex={viewerIndex}
          /* hiển thị phụ thuộc viewerIndex !== null && photos.length > 0 · cập nhật qua setViewerIndex. E05245. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setViewerIndex(null)}
        />
      )}
    </>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!photos.length».
 * Nhận «{ photos }: { photos: HostAttachment[] }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «photos.map».
 * Trả về cây giao diện cho React render.
 */
export function HostPropertyPhotoStrip({ photos }: { photos: HostAttachment[] }) {
  /* Trạng thái «viewerIndex» được cập nhật qua «setViewerIndex». K04537 · Nơi đặt lại gồm HostPropertyGallery. */
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  if (!photos.length) {
    return <Text style={s.emptyStripText}>Chưa có ảnh nhà trọ.</Text>;
  }

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.stripContent}
      >
        {photos.map((photo, idx) => (
          <AnimatedPressable
            key={photo.documentId}
            scaleTo={0.97}
            accessibilityLabel={`Xem ảnh ${idx + 1} trong tổng số ${photos.length} ảnh`}
            style={s.stripTile}
            /* cập nhật qua setViewerIndex. E05246. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setViewerIndex(idx)}
          >
            <PrivatePhoto photo={photo} compact />
            <View style={s.stripIndexBadge}>
              <Text style={s.stripIndexText}>{idx + 1}</Text>
            </View>
          </AnimatedPressable>
        ))}
      </ScrollView>

      {viewerIndex !== null && (
        <PhotoViewer
          photos={photos}
          initialIndex={viewerIndex}
          /* hiển thị phụ thuộc viewerIndex !== null · cập nhật qua setViewerIndex. E05247. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setViewerIndex(null)}
        />
      )}
    </>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduced».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useReducedMotionPreference», «useRef», «useState».
 * Trả về cây giao diện cho React render.
 */
function PhotoViewer({
  photos,
  initialIndex = 0,
  onClose,
}: {
  photos: HostAttachment[];
  initialIndex?: number;
  onClose(): void;
}) {
  const reduced = useReducedMotionPreference();
  /* Giữ «list» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const list = useRef<FlatList<HostAttachment>>(null);
  /* Giữ «target» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const target = useRef<number | null>(null);
  const safeInitial = Math.min(Math.max(initialIndex, 0), photos.length - 1);
  /* Trạng thái «index» được cập nhật qua «setIndex». K04541 · Nơi đặt lại gồm move. */
  const [index, setIndex] = useState(safeInitial);
  /* Trạng thái «viewport» được cập nhật qua «setViewport». */
  const [viewport, setViewport] = useState({ width: 0, height: 0 });

  /*
   * Điểm gọi chính gồm «list.current.scrollToOffset».
   * Nhận «next: number» từ bên gọi.
   * Các lời gọi cập nhật gồm «setIndex».
   * H04602 nhận thao tác từ E05253, E05254.
   */
  const move = (next: number) => {
    const clamped = Math.min(photos.length - 1, Math.max(0, next));
    target.current = clamped;
    setIndex(clamped);
    list.current?.scrollToOffset({ offset: clamped * viewport.width, animated: !reduced });
  };

  return (
    <Modal animationType={reduced ? 'none' : 'fade'} /* onRequestClose của Modal chuyển tới onClose. E05248. */ onRequestClose={onClose}>
      <SafeAreaProvider>
      <SafeAreaView style={s.viewerScreen} edges={['top', 'bottom', 'left', 'right']}>
        <View style={s.viewerHeader}>
          <Text accessibilityLiveRegion="polite" style={s.viewerTitle}>
            Ảnh {index + 1} / {photos.length}
          </Text>
          <AnimatedPressable
            accessibilityLabel="Đóng thư viện ảnh"
            style={s.viewerCloseBtn}
            /* onPress của AnimatedPressable chuyển tới onClose. E05249. */ onPress={onClose}
          >
            <Feather name="x" size={22} color={c.forestInk} />
          </AnimatedPressable>
        </View>

        <View
          style={s.viewerBody}
          /* cập nhật qua setViewport. E05250. Setter cục bộ, xem effect khi giá trị đổi. */ onLayout={e => {
            const { width, height } = e.nativeEvent.layout;
            setViewport({ width, height });
          }}
        >
          {viewport.width > 0 && viewport.height > 0 && (
            <FlatList
              testID="host-property-photo-pages"
              ref={list}
              key={`${viewport.width}:${viewport.height}`}
              data={photos}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              initialScrollIndex={safeInitial}
              keyExtractor={p => String(p.documentId)}
              getItemLayout={(_, i) => ({
                length: viewport.width,
                offset: viewport.width * i,
                index: i,
              })}
              /* hiển thị phụ thuộc viewport.width > 0 && viewport.height > 0. E05251. */ onScrollBeginDrag={() => {
                target.current = null;
              }}
              /* hiển thị phụ thuộc viewport.width > 0 && viewport.height > 0 · cập nhật qua setIndex. E05252. */ onScroll={e => {
                const offset = e.nativeEvent.contentOffset.x / viewport.width;
                if (target.current != null) {
                  if (Math.abs(offset - target.current) < 0.01) {
                    setIndex(target.current);
                    target.current = null;
                  }
                  return;
                }
                setIndex(Math.min(photos.length - 1, Math.max(0, Math.round(offset))));
              }}
              scrollEventThrottle={32}
              renderItem={({ item }) => (
                <View style={{ width: viewport.width, height: viewport.height, gap: 8 }}>
                  <View style={s.viewerImageBox}>
                    <PrivatePhoto key={item.documentId} photo={item} contain />
                  </View>
                  <View style={s.viewerCaptionBox}>
                    {item.fileName && <Text style={s.viewerMeta}>{item.fileName}</Text>}
                    {item.verificationStatus && (
                      <Text style={s.viewerMeta}>
                        Kiểm tra ảnh: {documentStatus(item.verificationStatus)}
                      </Text>
                    )}
                  </View>
                </View>
              )}
            />
          )}
        </View>

        <View style={s.viewerFooter}>
          <AnimatedPressable
            accessibilityLabel="Ảnh trước"
            disabled={index === 0}
            style={[s.viewerNavBtn, index === 0 && s.viewerNavDisabled]}
            /* khóa khi index === 0 · cập nhật qua setIndex. E05253 → H04602. */ onPress={() => move(index - 1)}
          >
            <Feather name="chevron-left" size={22} color={c.primary} />
          </AnimatedPressable>
          <Text style={s.viewerMeta}>Vuốt ngang để xem ảnh</Text>
          <AnimatedPressable
            accessibilityLabel="Ảnh tiếp theo"
            disabled={index === photos.length - 1}
            style={[s.viewerNavBtn, index === photos.length - 1 && s.viewerNavDisabled]}
            /* khóa khi index === photos.length - 1 · cập nhật qua setIndex. E05254 → H04602. */ onPress={() => move(index + 1)}
          >
            <Feather name="chevron-right" size={22} color={c.primary} />
          </AnimatedPressable>
        </View>
      </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const s = StyleSheet.create({
  fullImage: {
    width: '100%',
    height: '100%',
  },
  coverWrapper: {
    borderRadius: authRadius.xxl,
    overflow: 'hidden',
    backgroundColor: c.border,
  },
  cover: {
    height: 220,
    width: '100%',
    backgroundColor: c.softMint,
    position: 'relative',
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: authSpacing.lg,
    backgroundColor: '#EEF4F1',
  },
  fallbackText: {
    fontSize: 13,
    lineHeight: 19,
    color: c.textSecondary,
    textAlign: 'center',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: authRadius.round,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
  },
  retryText: {
    color: c.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  verifiedBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: authRadius.round,
  },
  verifiedText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    color: c.primary,
  },
  countPill: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    minHeight: 38,
    borderRadius: authRadius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  countPillText: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
    color: c.forestInk,
  },
  stripContent: {
    gap: 10,
    paddingVertical: 2,
  },
  stripTile: {
    width: 108,
    height: 82,
    borderRadius: authRadius.md,
    overflow: 'hidden',
    backgroundColor: c.softMint,
    borderWidth: 1,
    borderColor: c.border,
    position: 'relative',
  },
  stripIndexBadge: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    backgroundColor: 'rgba(20, 45, 41, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stripIndexText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  emptyStripText: {
    fontSize: 14,
    lineHeight: 20,
    color: c.textSecondary,
  },
  viewerScreen: {
    flex: 1,
    backgroundColor: c.background,
  },
  viewerHeader: {
    paddingHorizontal: authSpacing.xl,
    paddingVertical: authSpacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.border,
  },
  viewerTitle: {
    color: c.forestInk,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
  },
  viewerCloseBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: authRadius.round,
  },
  viewerBody: {
    flex: 1,
  },
  viewerImageBox: {
    flex: 1,
    paddingHorizontal: authSpacing.md,
    paddingTop: authSpacing.md,
  },
  viewerCaptionBox: {
    paddingHorizontal: authSpacing.xl,
    paddingBottom: authSpacing.md,
    gap: 4,
  },
  viewerMeta: {
    fontSize: 13,
    lineHeight: 19,
    color: c.textSecondary,
  },
  viewerFooter: {
    paddingHorizontal: authSpacing.xl,
    paddingVertical: authSpacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.border,
  },
  viewerNavBtn: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: authRadius.round,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerNavDisabled: {
    opacity: 0.35,
  },
});
