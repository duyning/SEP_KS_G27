/*
 * Module Cộng đồng và kiểm duyệt · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý cộng đồng.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «community.ts».
 * Được tham chiếu từ «[postId].tsx», «create.tsx», «community-post-card.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DisplayPhoto», «DisplayVideo», «buildServerMediaDisplay», «SafePhotoTile», «CommunityMediaGallery», «CommunityImageViewerModal», «CommunityVideoPlayerModal».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * community-media.tsx · F01020 · docs/modules/M08.md.
 */
import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { WebView } from 'react-native-webview';
import { Feather } from '@expo/vector-icons';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import {
  getCommunityImageUrl,
  getCommunityVideoUrl,
  type CommunityMediaMeta,
} from '@/services/community';

/* Khai báo cấu trúc dữ liệu dùng cho cộng đồng và kiểm duyệt. */
export interface DisplayPhoto {
  key: string;
  uri: string;
  headers?: Record<string, string>;
}

/* Khai báo cấu trúc dữ liệu dùng cho cộng đồng và kiểm duyệt. */
export interface DisplayVideo {
  key: string;
  uri: string;
  fileName: string;
  headers?: Record<string, string>;
  durationLabel?: string | null;
  sizeLabel?: string | null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «token», «videos[0]».
 * Nhận «postId: number», «images: readonly CommunityMediaMeta[]», «videos: readonly CommunityMediaMeta[]», «token?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «images.map», «getCommunityImageUrl», «getCommunityVideoUrl».
 * H04347 được tham chiếu từ CommunityPostDetailScreen, CommunityPostCardInner.
 */
export function buildServerMediaDisplay(
  postId: number,
  images: readonly CommunityMediaMeta[],
  videos: readonly CommunityMediaMeta[],
  token?: string | null
): { photos: DisplayPhoto[]; video: DisplayVideo | null } {
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
  return {
    photos: images.map(img => ({
      key: `srv-img-${img.id}`,
      uri: getCommunityImageUrl(postId, img.id),
      headers,
    })),
    video: videos[0]
      ? {
          key: `srv-vid-${videos[0].id}`,
          uri: getCommunityVideoUrl(postId, videos[0].id),
          fileName: videos[0].fileName,
          headers,
        }
      : null,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «failed», «photo.headers».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState».
 * Trả về cây giao diện cho React render.
 */
function SafePhotoTile({
  photo,
  style,
  onPress,
  overlayCount,
}: {
  photo: DisplayPhoto;
  style: object;
  onPress: () => void;
  overlayCount?: number;
}) {
  /* Trạng thái «failed» được cập nhật qua «setFailed». */
  const [failed, setFailed] = useState(false);

  return (
    <AnimatedPressable
      scaleTo={0.985}
      style={[s.photoWrap, style]}
      accessibilityLabel="Mở xem ảnh kích thước đầy đủ"
      /* onPress của AnimatedPressable chuyển tới onPress. E04635. */ onPress={onPress}
    >
      {failed ? (
        <View style={s.imgFallback}>
          <Feather name="image" size={22} color={c.textMuted} />
          <Text style={s.imgFallbackText}>Không tải được ảnh</Text>
        </View>
      ) : (
        <Image
          source={photo.headers ? { uri: photo.uri, headers: photo.headers } : { uri: photo.uri }}
          style={s.imgFull}
          contentFit="cover"
          recyclingKey={photo.key}
          /* hiển thị phụ thuộc nhánh của failed · cập nhật qua setFailed. E04636. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setFailed(true)}
        />
      )}
      {overlayCount != null && overlayCount > 0 && (
        <View style={s.moreOverlay}>
          <Text style={s.moreOverlayText}>+{overlayCount}</Text>
        </View>
      )}
    </AnimatedPressable>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!photos.length && !video», «compact», «photos.length > 3».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState», «photos.map».
 * Trả về cây giao diện cho React render.
 */
/**
 * Renders photos and/or video for a community post.
 * Renders NOTHING when there is no media (no meaningless placeholder).
 * Videos never autoplay audio; tapping opens a dedicated player that stops when closed.
 */
export function CommunityMediaGallery({
  photos,
  video,
  compact = false,
}: {
  photos: readonly DisplayPhoto[];
  video: DisplayVideo | null;
  compact?: boolean;
}) {
  /* Trạng thái «viewerIndex» được cập nhật qua «setViewerIndex». */
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  /* Trạng thái «videoOpen» được cập nhật qua «setVideoOpen». */
  const [videoOpen, setVideoOpen] = useState(false);

  if (!photos.length && !video) return null;

  return (
    <View style={s.wrap}>
      {photos.length === 1 && (
        <SafePhotoTile
          photo={photos[0]}
          style={compact ? s.singleCompact : s.singleFull}
          /* hiển thị phụ thuộc photos.length === 1 · cập nhật qua setViewerIndex. E04637. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setViewerIndex(0)}
        />
      )}

      {photos.length === 2 && (
        <View style={s.twoGrid}>
          {photos.map((photo, idx) => (
            <SafePhotoTile
              key={photo.key}
              photo={photo}
              style={s.halfTile}
              /* hiển thị phụ thuộc photos.length === 2 · cập nhật qua setViewerIndex. E04638. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setViewerIndex(idx)}
            />
          ))}
        </View>
      )}

      {photos.length >= 3 && (
        <View style={s.multiGrid}>
          <SafePhotoTile
            photo={photos[0]}
            style={s.multiPrimary}
            /* hiển thị phụ thuộc photos.length >= 3 · cập nhật qua setViewerIndex. E04639. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setViewerIndex(0)}
          />
          <View style={s.multiSideCol}>
            <SafePhotoTile
              photo={photos[1]}
              style={s.multiSideTile}
              /* hiển thị phụ thuộc photos.length >= 3 · cập nhật qua setViewerIndex. E04640. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setViewerIndex(1)}
            />
            <SafePhotoTile
              photo={photos[2]}
              style={s.multiSideTile}
              overlayCount={photos.length > 3 ? photos.length - 3 : undefined}
              /* hiển thị phụ thuộc photos.length >= 3 · cập nhật qua setViewerIndex. E04641. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setViewerIndex(2)}
            />
          </View>
        </View>
      )}

      {video && (
        <AnimatedPressable
          scaleTo={0.985}
          style={s.videoCard}
          accessibilityLabel={`Phát video ${video.fileName}`}
          /* hiển thị phụ thuộc video · cập nhật qua setVideoOpen. E04642. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setVideoOpen(true)}
        >
          <View style={s.videoPlayCircle}>
            <Feather name="play" size={18} color="#FFFFFF" style={{ marginLeft: 2 }} />
          </View>
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Text style={s.videoTitle} numberOfLines={1}>
              Video đính kèm · {video.fileName}
            </Text>
            <Text style={s.videoMeta} numberOfLines={1}>
              MP4 · Chạm để xem (không tự phát âm thanh)
              {video.durationLabel ? ` · ${video.durationLabel}` : ''}
              {video.sizeLabel ? ` · ${video.sizeLabel}` : ''}
            </Text>
          </View>
          <Feather name="chevron-right" size={16} color={c.primary} />
        </AnimatedPressable>
      )}

      {/* Full-Screen Image Viewer */}
      {viewerIndex !== null && (
        <CommunityImageViewerModal
          photos={photos}
          initialIndex={viewerIndex}
          /* hiển thị phụ thuộc viewerIndex !== null · cập nhật qua setViewerIndex. E04643. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setViewerIndex(null)}
        />
      )}

      {/* Controlled Video Player Modal (unmounts & stops audio immediately on close) */}
      {video && videoOpen && (
        <CommunityVideoPlayerModal
          video={video}
          /* hiển thị phụ thuộc video && videoOpen · cập nhật qua setVideoOpen. E04644. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setVideoOpen(false)}
        />
      )}
    </View>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «photo.headers».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useWindowDimensions», «useSafeAreaInsets», «useState», «photos.map».
 * Trả về cây giao diện cho React render.
 */
function CommunityImageViewerModal({
  photos,
  initialIndex,
  onClose,
}: {
  photos: readonly DisplayPhoto[];
  initialIndex: number;
  onClose: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  /* Trạng thái «active» được cập nhật qua «setActive». */
  const [active, setActive] = useState(initialIndex);

  return (
    <Modal visible transparent animationType="fade" /* onRequestClose của Modal chuyển tới onClose. E04645. */ onRequestClose={onClose}>
      <View style={s.viewerBackdrop}>
        <View style={[s.viewerTopBar, { paddingTop: insets.top + 8 }]}>
          <Text style={s.viewerCounter}>
            {active + 1} / {photos.length}
          </Text>
          <AnimatedPressable
            accessibilityLabel="Đóng xem ảnh"
            style={s.viewerCloseBtn}
            /* onPress của AnimatedPressable chuyển tới onClose. E04646. */ onPress={onClose}
          >
            <Feather name="x" size={22} color="#FFFFFF" />
          </AnimatedPressable>
        </View>

        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          contentOffset={{ x: initialIndex * width, y: 0 }}
          /* cập nhật qua setActive. E04647. */ onMomentumScrollEnd={e => {
            const idx = Math.round(e.nativeEvent.contentOffset.x / Math.max(1, width));
            setActive(Math.max(0, Math.min(photos.length - 1, idx)));
          }}
        >
          {photos.map(photo => (
            <View key={photo.key} style={{ width, height: height - 110, justifyContent: 'center' }}>
              <Image
                source={
                  photo.headers ? { uri: photo.uri, headers: photo.headers } : { uri: photo.uri }
                }
                style={{ width, height: height * 0.72 }}
                contentFit="contain"
              />
            </View>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «error», «video.headers && /^https?:\/\//i.test(video.uri)».
 * Nhận «{ video, onClose, }: { video: DisplayVideo onClose: () => void }» từ bên gọi.
 * Điểm gọi chính gồm «useSafeAreaInsets», «useState», «test».
 * Trả về cây giao diện cho React render.
 */
function CommunityVideoPlayerModal({
  video,
  onClose,
}: {
  video: DisplayVideo;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  /* Trạng thái «loading» được cập nhật qua «setLoading». K04254 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «error» được cập nhật qua «setError». */
  const [error, setError] = useState(false);

  const safeSrc = JSON.stringify(video.uri);
  const playerHtml = `<!DOCTYPE html>
<html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"/>
<style>
  html,body{margin:0;padding:0;width:100%;height:100%;background:#0C1816;display:flex;align-items:center;justify-content:center;}
  video{width:100%;max-height:100%;background:#000;outline:none;}
</style></head>
<body>
<video id="v" controls playsinline preload="metadata" src=${safeSrc}></video>
<script>
  var v = document.getElementById('v');
  v.onerror = function(){ if(window.ReactNativeWebView) window.ReactNativeWebView.postMessage('video-error'); };
  v.onloadedmetadata = function(){ if(window.ReactNativeWebView) window.ReactNativeWebView.postMessage('video-ready'); };
</script>
</body></html>`;

  return (
    <Modal visible transparent animationType="fade" /* onRequestClose của Modal chuyển tới onClose. E04648. */ onRequestClose={onClose}>
      <View style={s.viewerBackdrop}>
        <View style={[s.viewerTopBar, { paddingTop: insets.top + 8 }]}>
          <Text style={s.viewerCounter} numberOfLines={1}>
            {video.fileName}
          </Text>
          <AnimatedPressable
            accessibilityLabel="Đóng trình phát video"
            style={s.viewerCloseBtn}
            /* onPress của AnimatedPressable chuyển tới onClose. E04649. */ onPress={onClose}
          >
            <Feather name="x" size={22} color="#FFFFFF" />
          </AnimatedPressable>
        </View>

        <View style={s.videoStage}>
          {error ? (
            <View style={s.videoErrBox}>
              <Feather name="alert-circle" size={28} color="#FFFFFF" />
              <Text style={s.videoErrText}>
                Không thể phát video này trên thiết bị hiện tại.
              </Text>
              <AnimatedPressable style={s.videoClosePill} /* hiển thị phụ thuộc nhánh của error. E04650. */ onPress={onClose}>
                <Text style={s.videoClosePillText}>Đóng</Text>
              </AnimatedPressable>
            </View>
          ) : (
            <>
              <WebView
                source={
                  video.headers && /^https?:\/\//i.test(video.uri)
                    ? { uri: video.uri, headers: video.headers }
                    : { html: playerHtml }
                }
                style={{ flex: 1, backgroundColor: '#0C1816' }}
                allowsInlineMediaPlayback
                mediaPlaybackRequiresUserAction
                javaScriptEnabled
                /* hiển thị phụ thuộc nhánh của error · cập nhật qua setLoading. E04651. Setter cục bộ, xem effect khi giá trị đổi. */ onLoadEnd={() => setLoading(false)}
                /* hiển thị phụ thuộc nhánh của error · cập nhật qua setLoading, setError. E04652. */ onError={() => {
                  setLoading(false);
                  setError(true);
                }}
                /* hiển thị phụ thuộc nhánh của error · cập nhật qua setLoading, setError. E04653. */ onMessage={e => {
                  if (e.nativeEvent.data === 'video-error') {
                    setLoading(false);
                    setError(true);
                  } else if (e.nativeEvent.data === 'video-ready') {
                    setLoading(false);
                  }
                }}
              />
              {loading && (
                <View style={s.videoLoading} pointerEvents="none">
                  <ActivityIndicator color="#FFFFFF" size="large" />
                </View>
              )}
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  wrap: {
    gap: 8,
  },
  photoWrap: {
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: c.softMint,
    position: 'relative',
  },
  imgFull: {
    width: '100%',
    height: '100%',
  },
  imgFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#EEF4F1',
    padding: 12,
  },
  imgFallbackText: {
    fontSize: 11.5,
    color: c.textSecondary,
    textAlign: 'center',
  },
  singleCompact: {
    width: '100%',
    aspectRatio: 16 / 10,
  },
  singleFull: {
    width: '100%',
    aspectRatio: 4 / 3,
  },
  twoGrid: {
    flexDirection: 'row',
    gap: 6,
    height: 176,
  },
  halfTile: {
    flex: 1,
    height: '100%',
  },
  multiGrid: {
    flexDirection: 'row',
    gap: 6,
    height: 204,
  },
  multiPrimary: {
    flex: 1.45,
    height: '100%',
  },
  multiSideCol: {
    flex: 1,
    gap: 6,
  },
  multiSideTile: {
    flex: 1,
  },
  moreOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(20, 45, 41, 0.54)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreOverlayText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  videoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: '#F2F8F6',
  },
  videoPlayCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  videoMeta: {
    fontSize: 11.5,
    color: c.textSecondary,
  },
  viewerBackdrop: {
    flex: 1,
    backgroundColor: '#0C1816',
  },
  viewerTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
  },
  viewerCounter: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  viewerCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoStage: {
    flex: 1,
    position: 'relative',
  },
  videoLoading: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoErrBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 12,
  },
  videoErrText: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
  },
  videoClosePill: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: authRadius.round,
    backgroundColor: c.primary,
  },
  videoClosePillText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
