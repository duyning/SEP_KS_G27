/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý tìm kiếm · bản đồ.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «search-map-sheet.tsx», «search-map-view.tsx», «motion.ts», «map-search.ts».
 * Điểm đọc đầu tiên gồm «SearchMapView», «visibleRooms», «groups», «unlocatedCount», «selectedGroup», «injectMapCall», «handleMessage».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * search-map-view.native.tsx · F01100 · docs/modules/M05.md.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeIn, FadeOut, ReduceMotion } from 'react-native-reanimated';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { triggerHaptic } from '@/constants/motion';
import {
  countUnlocatedRooms,
  filterRoomsInMapBounds,
  groupRoomsByPropertyCoordinate,
  searchMapPageUrl,
  type MapBounds,
} from '@/services/map-search';
import { SearchMapSheet } from './search-map-sheet';
import type { SearchMapViewProps } from './search-map-view';

const defaultMapError = 'Không tải được VietMap. Bạn có thể thử lại hoặc xem dạng danh sách.';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «selectedGroupId», «!mapUrl», «!mapUrl || tilesReady || mapError».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [rooms, boundsFilter]», «useMemo [visibleRooms]», «useMemo [rooms]».
 * Điểm gọi chính gồm «useRef», «searchMapPageUrl», «useState», «filterRoomsInMapBounds», «groupRoomsByPropertyCoordinate», «countUnlocatedRooms».
 * Các lời gọi cập nhật gồm «setTimeout», «setMapError».
 * Trả về cây giao diện cho React render.
 */
export function SearchMapView({
  rooms,
  loading,
  origin,
  boundsFilter,
  selectedGroupId,
  favorites,
  pendingFavorites,
  canFavorite,
  onSelectGroup,
  onApplyBoundsFilter,
  onViewportChange,
  onLocateOrigin,
  onToggleFavorite,
  onOpenDetail,
  onSwitchToList,
  onMapSheetSnapChange,
}: SearchMapViewProps) {
  /* Giữ «webRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const webRef = useRef<ComponentRef<typeof WebView> | null>(null);
  const mapUrl = searchMapPageUrl(
    process.env.EXPO_PUBLIC_PROPERTY_MAP_URL,
    process.env.EXPO_PUBLIC_API_URL || '',
    __DEV__
  );
  /* Trạng thái «mapReady» được cập nhật qua «setMapReady». K04917 · Nơi đặt lại gồm handleMessage, handleRetryMap. */
  const [mapReady, setMapReady] = useState(false);
  /* Trạng thái «tilesReady» được cập nhật qua «setTilesReady». K04918 · Nơi đặt lại gồm handleMessage, handleRetryMap, handleToggleLayer. */
  const [tilesReady, setTilesReady] = useState(false);
  /* Trạng thái «mapError» được cập nhật qua «setMapError» trong «SearchMapView». K04919 · Nơi đặt lại gồm handleMessage, handleRetryMap. */
  const [mapError, setMapError] = useState<string | null>(null);
  /* Trạng thái «tileNotice» được cập nhật qua «setTileNotice». K04920 · Nơi đặt lại gồm handleMessage, handleRetryMap, handleToggleLayer. */
  const [tileNotice, setTileNotice] = useState<string | null>(null);
  /* Trạng thái «locateNotice» được cập nhật qua «setLocateNotice». K04921 · Nơi đặt lại gồm handleMessage, handleLocateMe. */
  const [locateNotice, setLocateNotice] = useState<string | null>(null);
  /* Trạng thái «locating» được cập nhật qua «setLocating». K04922 · Nơi đặt lại gồm handleMessage, handleRetryMap, handleLocateMe. */
  const [locating, setLocating] = useState(false);
  /* Trạng thái «layerMode» được cập nhật qua «setLayerMode». K04923 · Nơi đặt lại gồm handleMessage, handleToggleLayer. */
  const [layerMode, setLayerMode] = useState<'street' | 'satellite'>('street');
  /* Trạng thái «reloadNonce» được cập nhật qua «setReloadNonce». K04924 · Nơi đặt lại gồm handleRetryMap. */
  const [reloadNonce, setReloadNonce] = useState(0);
  /* Trạng thái «pendingViewport» được cập nhật qua «setPendingViewport». K04925 · Nơi đặt lại gồm handleMessage. */
  const [pendingViewport, setPendingViewport] = useState<MapBounds | null>(null);
  /* Trạng thái «viewportDirty» được cập nhật qua «setViewportDirty». K04926 · Nơi đặt lại gồm handleMessage, handleSearchThisArea, handleClearBounds. */
  const [viewportDirty, setViewportDirty] = useState(false);
  /* Giữ «hasFittedOnce» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const hasFittedOnce = useRef(false);

  /* Tính lại «visibleRooms» khi phụ thuộc thay đổi, gồm «rooms», «boundsFilter». */
  /* Điểm gọi chính gồm «filterRoomsInMapBounds». */
  const visibleRooms = useMemo(
    () => filterRoomsInMapBounds(rooms, boundsFilter),
    [rooms, boundsFilter]
  );
  /* Tính lại «groups» khi phụ thuộc thay đổi, gồm «visibleRooms». */
  /* Điểm gọi chính gồm «groupRoomsByPropertyCoordinate». */
  const groups = useMemo(
    () => groupRoomsByPropertyCoordinate(visibleRooms),
    [visibleRooms]
  );
  /* Tính lại «unlocatedCount» khi phụ thuộc thay đổi, gồm «rooms». */
  /* Điểm gọi chính gồm «countUnlocatedRooms». */
  const unlocatedCount = useMemo(() => countUnlocatedRooms(rooms), [rooms]);

  /* Tính lại «selectedGroup» khi phụ thuộc thay đổi, gồm «groups», «selectedGroupId». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «selectedGroupId».
   * Điểm gọi chính gồm «groups.find».
   */
  const selectedGroup = useMemo(
    () => (selectedGroupId ? groups.find(g => g.id === selectedGroupId) ?? null : null),
    [groups, selectedGroupId]
  );

  const visibleError = mapError || (!mapUrl ? 'Ứng dụng chưa được cấu hình địa chỉ bản đồ VietMap.' : null);
  /* Hiệu ứng liên quan đến «setTimeout», «setMapError», «clearTimeout» khi phụ thuộc thay đổi, gồm «mapError», «mapReady», «mapUrl», «reloadNonce», «tilesReady». Hàm trả về phụ trách dọn dẹp. K04932 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    if (!mapUrl || tilesReady || mapError) return;
    const timer = setTimeout(() => setMapError(defaultMapError), mapReady ? 40_000 : 12_000);
    return () => clearTimeout(timer);
  }, [mapError, mapReady, mapUrl, reloadNonce, tilesReady]);

  /* Giữ tham chiếu hàm «injectMapCall» với danh sách phụ thuộc rỗng. */
  /*
   * Điểm gọi chính gồm «webRef.current.injectJavaScript».
   * Nhận «script: string» từ bên gọi.
   * Điểm gọi trong mã gồm «SearchMapView», «handleSelectGroupFromSheet», «handleLocateMe».
   */
  const injectMapCall = useCallback((script: string) => {
    webRef.current?.injectJavaScript(`(function(){${script}})();true;`);
  }, []);

  // Push marker & origin updates to WebView WITHOUT remounting map or losing camera
  /* Hiệu ứng liên quan đến «groups.map», «injectMapCall», «JSON.stringify» khi phụ thuộc thay đổi, gồm «boundsFilter», «groups», «injectMapCall», «mapReady», «origin», «selectedGroup.id». */
  useEffect(() => {
    if (!mapReady) return;
    const payload = {
      groups: groups.map(g => ({
        id: g.id,
        point: g.point,
        propertyCount: g.propertyCount,
        roomTypeCount: g.roomTypeCount,
        minPrice: g.minPrice,
        availableRoomsTotal: g.availableRoomsTotal,
        priceLabel: g.priceLabel,
      })),
      selectedGroupId: selectedGroup?.id || null,
      origin: origin || null,
      fitToData: !hasFittedOnce.current && !boundsFilter && groups.length > 0,
    };
    if (payload.fitToData) {
      hasFittedOnce.current = true;
    }
    injectMapCall(
      `if (window.__NESThubMap) window.__NESThubMap.updateData(${JSON.stringify(payload)});`
    );
  }, [boundsFilter, groups, injectMapCall, mapReady, origin, selectedGroup?.id]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «event.nativeEvent.url !== mapUrl», «msg.type», «msg.mode === 'satellite'».
   * Nhận «event: WebViewMessageEvent» từ bên gọi.
   * Điểm gọi chính gồm «triggerHaptic», «onSelectGroup», «onViewportChange», «onLocateOrigin».
   * Các lời gọi cập nhật gồm «setMapReady», «setLayerMode», «setMapError», «setTilesReady», «setTileNotice», «setPendingViewport».
   * Xử lý lỗi qua «catch».
   * H04882 nhận thao tác từ E05825.
   */
  const handleMessage = (event: WebViewMessageEvent) => {
    if (event.nativeEvent.url !== mapUrl) return;
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      switch (msg.type) {
        case 'ready':
          setMapReady(true);
          setLayerMode(msg.mode === 'satellite' ? 'satellite' : 'street');
          break;
        case 'map-error':
          setMapError(msg.reason === 'missing-vietmap-config' ? 'Trang bản đồ chưa được cấu hình VietMap.' : defaultMapError);
          break;
        case 'layer-fallback':
          setTilesReady(false);
          setLayerMode(msg.mode === 'satellite' ? 'satellite' : 'street');
          setTileNotice(msg.mode === 'satellite'
            ? 'Nền đường phố VietMap chưa tải được.'
            : 'Ảnh vệ tinh VietMap chưa tải được.');
          break;
        case 'tiles-loaded':
          setTilesReady(true);
          setMapError(null);
          break;
        case 'select-group':
          void triggerHaptic('selection');
          onSelectGroup(typeof msg.groupId === 'string' ? msg.groupId : null);
          break;
        case 'viewport-moved':
          if (msg.bounds) {
            const b = msg.bounds as MapBounds;
            setPendingViewport(b);
            onViewportChange(b);
            if (msg.userInitiated) {
              setViewportDirty(true);
            }
          }
          break;
        case 'locate-result':
          setLocating(false);
          setLocateNotice(null);
          if (Number.isFinite(msg.latitude) && Number.isFinite(msg.longitude)) {
            onLocateOrigin?.(msg.latitude, msg.longitude);
          }
          break;
        case 'locate-error':
          setLocating(false);
          setLocateNotice(
            typeof msg.message === 'string'
              ? msg.message
              : 'Chưa thể định vị vị trí hiện tại.'
          );
          break;
        default:
          break;
      }
    } catch {
      // Ignore malformed messages outside bridge contract
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «mapReady».
   * Nhận «groupId: string | null» từ bên gọi.
   * Điểm gọi chính gồm «onSelectGroup», «injectMapCall», «Boolean».
   * H04883 nhận thao tác từ E05838.
   */
  const handleSelectGroupFromSheet = (groupId: string | null) => {
    onSelectGroup(groupId);
    if (mapReady) {
      injectMapCall(
        `if (window.__NESThubMap) window.__NESThubMap.selectGroup(${JSON.stringify(groupId)}, ${Boolean(groupId)});`
      );
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!pendingViewport».
   * Điểm gọi chính gồm «triggerHaptic», «onApplyBoundsFilter».
   * Các lời gọi cập nhật gồm «setViewportDirty».
   * H04884 nhận thao tác từ E05830.
   */
  const handleSearchThisArea = () => {
    if (!pendingViewport) return;
    void triggerHaptic('light');
    setViewportDirty(false);
    onApplyBoundsFilter(pendingViewport);
  };

  /*
   * Điểm gọi chính gồm «triggerHaptic», «onApplyBoundsFilter».
   * Các lời gọi cập nhật gồm «setViewportDirty».
   * H04885 nhận thao tác từ E05831, E05841.
   */
  const handleClearBounds = () => {
    void triggerHaptic('light');
    setViewportDirty(false);
    onApplyBoundsFilter(null);
  };

  /*
   * Xử lý thao tác «handleRetryMap» trong phạm vi bản đồ.
   * Các lời gọi cập nhật gồm «setMapError», «setMapReady», «setTilesReady», «setTileNotice», «setLocating», «setReloadNonce».
   * H04886 nhận thao tác từ E05828.
   */
  const handleRetryMap = () => {
    setMapError(null);
    setMapReady(false);
    setTilesReady(false);
    setTileNotice(null);
    setLocating(false);
    hasFittedOnce.current = false;
    setReloadNonce(n => n + 1);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!mapReady || locating».
   * Điểm gọi chính gồm «triggerHaptic», «injectMapCall».
   * Các lời gọi cập nhật gồm «setLocateNotice», «setLocating».
   * H04887 nhận thao tác từ E05833.
   */
  const handleLocateMe = () => {
    if (!mapReady || locating) return;
    void triggerHaptic('light');
    setLocateNotice(null);
    setLocating(true);
    injectMapCall('if (window.__NESThubMap) window.__NESThubMap.locateUser();');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!mapReady», «layerMode === 'street'».
   * Điểm gọi chính gồm «triggerHaptic», «injectMapCall».
   * Các lời gọi cập nhật gồm «setLayerMode», «setTilesReady», «setTileNotice».
   * H04888 nhận thao tác từ E05835.
   */
  const handleToggleLayer = () => {
    if (!mapReady) return;
    void triggerHaptic('selection');
    const next = layerMode === 'street' ? 'satellite' : 'street';
    setLayerMode(next);
    setTilesReady(false);
    setTileNotice(null);
    injectMapCall(`if (window.__NESThubMap) window.__NESThubMap.setLayer(${JSON.stringify(next)});`);
  };

  return (
    <View style={s.container}>
      {mapUrl && <WebView
        key={`map-${reloadNonce}`}
        ref={webRef}
        source={{ uri: mapUrl }}
        style={s.webview}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        geolocationEnabled
        mixedContentMode="never"
        allowFileAccess={false}
        sharedCookiesEnabled={false}
        thirdPartyCookiesEnabled={false}
        setSupportMultipleWindows={false}
        /* hiển thị phụ thuộc mapUrl. E05824. */ onShouldStartLoadWithRequest={request => request.url === mapUrl}
        /* hiển thị phụ thuộc mapUrl · xét event.nativeEvent.url !== mapUrl · cập nhật qua setMapReady, setLayerMode, setMapError. E05825 → H04882. */ onMessage={handleMessage}
        /* hiển thị phụ thuộc mapUrl · cập nhật qua setMapError. E05826. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setMapError(defaultMapError)}
        /* hiển thị phụ thuộc mapUrl · cập nhật qua setMapError. E05827. */ onHttpError={event => {
          if (event.nativeEvent.url === mapUrl) setMapError(defaultMapError);
        }}
        accessibilityLabel="Bản đồ tìm phòng trọ VietMap"
      />}

      {/* Loading overlay on initial WebView mount */}
      {!tilesReady && !visibleError && (
        <View style={s.loadingOverlay} pointerEvents="none">
          <ActivityIndicator color={c.primary} size="small" />
          <Text style={s.loadingText}>Đang tải bản đồ VietMap...</Text>
        </View>
      )}

      {/* Map error state */}
      {visibleError && (
        <View style={s.errorOverlay}>
          <View style={s.errorCard}>
            <Feather name="map-pin" size={26} color={c.primary} />
            <Text style={s.errorTitle}>Không tải được bản đồ</Text>
            <Text style={s.errorText}>{visibleError}</Text>
            <View style={s.errorActions}>
              {mapUrl && <AnimatedPressable style={s.retryBtn} /* hiển thị phụ thuộc mapUrl · cập nhật qua setMapError, setMapReady, setTilesReady. E05828 → H04886. */ onPress={handleRetryMap}>
                <Feather name="refresh-cw" size={14} color="#FFFFFF" />
                <Text style={s.retryBtnText}>Thử lại</Text>
              </AnimatedPressable>}
              <AnimatedPressable style={s.listFallbackBtn} /* hiển thị phụ thuộc visibleError. E05829. */ onPress={onSwitchToList}>
                <Text style={s.listFallbackText}>Xem danh sách</Text>
              </AnimatedPressable>
            </View>
          </View>
        </View>
      )}

      {/* Top floating pills: Search in this area / Bounds clear / Loading badge / Notices */}
      <View style={s.topOverlay} pointerEvents="box-none">
        {loading && mapReady && (
          <View style={s.statusPill}>
            <ActivityIndicator size="small" color={c.primary} />
            <Text style={s.statusPillText}>Đang cập nhật kết quả...</Text>
          </View>
        )}

        {viewportDirty && !loading && (
          <Animated.View
            entering={FadeIn.duration(180).reduceMotion(ReduceMotion.System)}
            exiting={FadeOut.duration(150).reduceMotion(ReduceMotion.System)}
          >
            <AnimatedPressable
              style={s.searchAreaBtn}
              accessibilityLabel="Tìm phòng trong khu vực bản đồ đang xem"
              /* hiển thị phụ thuộc viewportDirty && !loading · xét !pendingViewport · cập nhật qua setViewportDirty. E05830 → H04884. */ onPress={handleSearchThisArea}
            >
              <Feather name="search" size={14} color="#FFFFFF" />
              <Text style={s.searchAreaText}>Tìm trong khu vực này</Text>
            </AnimatedPressable>
          </Animated.View>
        )}

        {boundsFilter && !viewportDirty && (
          <AnimatedPressable
            style={s.boundsActivePill}
            accessibilityLabel="Bỏ giới hạn vùng bản đồ"
            /* hiển thị phụ thuộc boundsFilter && !viewportDirty · cập nhật qua setViewportDirty. E05831 → H04885. */ onPress={handleClearBounds}
          >
            <Feather name="crop" size={13} color={c.primary} />
            <Text style={s.boundsActiveText}>Đang xem vùng đã chọn</Text>
            <Feather name="x" size={14} color={c.primary} />
          </AnimatedPressable>
        )}

        {(locateNotice || tileNotice) && (
          <AnimatedPressable
            style={s.noticeBanner}
            /* hiển thị phụ thuộc locateNotice || tileNotice · cập nhật qua setLocateNotice, setTileNotice. E05832. */ onPress={() => {
              setLocateNotice(null);
              setTileNotice(null);
            }}
          >
            <Feather name="info" size={13} color={c.forestInk} />
            <Text style={s.noticeText} numberOfLines={2}>
              {locateNotice || tileNotice}
            </Text>
            <Feather name="x" size={13} color={c.textSecondary} />
          </AnimatedPressable>
        )}
      </View>

      {/* Right Floating Map Controls */}
      {mapReady && !visibleError && (
        <View style={s.controlsCol} pointerEvents="box-none">
          <AnimatedPressable
            style={s.ctrlBtn}
            accessibilityLabel="Định vị vị trí hiện tại"
            /* hiển thị phụ thuộc mapReady && !visibleError · xét !mapReady || locating · cập nhật qua setLocateNotice, setLocating. E05833 → H04887. */ onPress={handleLocateMe}
          >
            {locating ? (
              <ActivityIndicator size="small" color={c.primary} />
            ) : (
              <Feather name="crosshair" size={18} color={c.forestInk} />
            )}
          </AnimatedPressable>

          <AnimatedPressable
            style={s.ctrlBtn}
            accessibilityLabel="Xem toàn bộ ghim nhà trọ"
            /* hiển thị phụ thuộc mapReady && !visibleError. E05834 → H04970, H04881. */ onPress={() => {
              void triggerHaptic('light');
              injectMapCall('if (window.__NESThubMap) window.__NESThubMap.fitAll(true);');
            }}
          >
            <Feather name="maximize" size={17} color={c.forestInk} />
          </AnimatedPressable>

          <AnimatedPressable
            style={[s.ctrlBtn, layerMode === 'satellite' && s.ctrlBtnActive]}
            accessibilityLabel={layerMode === 'satellite' ? 'Chuyển sang bản đồ đường phố' : 'Chuyển sang ảnh vệ tinh'}
            /* hiển thị phụ thuộc mapReady && !visibleError · xét !mapReady · cập nhật qua setLayerMode, setTilesReady, setTileNotice. E05835 → H04888. */ onPress={handleToggleLayer}
          >
            <Feather
              name="layers"
              size={17}
              color={layerMode === 'satellite' ? '#FFFFFF' : c.forestInk}
            />
          </AnimatedPressable>

          <View style={s.zoomGroup}>
            <AnimatedPressable
              style={s.zoomBtn}
              accessibilityLabel="Phóng to bản đồ"
              /* hiển thị phụ thuộc mapReady && !visibleError. E05836 → H04881. */ onPress={() =>
                injectMapCall('if (window.__NESThubMap) window.__NESThubMap.zoomIn();')
              }
            >
              <Feather name="plus" size={18} color={c.forestInk} />
            </AnimatedPressable>
            <View style={s.zoomDivider} />
            <AnimatedPressable
              style={s.zoomBtn}
              accessibilityLabel="Thu nhỏ bản đồ"
              /* hiển thị phụ thuộc mapReady && !visibleError. E05837 → H04881. */ onPress={() =>
                injectMapCall('if (window.__NESThubMap) window.__NESThubMap.zoomOut();')
              }
            >
              <Feather name="minus" size={18} color={c.forestInk} />
            </AnimatedPressable>
          </View>
        </View>
      )}

      {/* 3-State Bottom Sheet */}
      <SearchMapSheet
        groups={groups}
        selectedGroup={selectedGroup}
        unlocatedCount={unlocatedCount}
        boundsActive={Boolean(boundsFilter)}
        loading={loading}
        favorites={favorites}
        pendingFavorites={pendingFavorites}
        canFavorite={canFavorite}
        /* xét mapReady. E05838 → H04883. */ onSelectGroup={handleSelectGroupFromSheet}
        /* onToggleFavorite của SearchMapSheet chuyển tới onToggleFavorite. E05839. */ onToggleFavorite={onToggleFavorite}
        /* onOpenDetail của SearchMapSheet chuyển tới onOpenDetail. E05840. */ onOpenDetail={onOpenDetail}
        /* cập nhật qua setViewportDirty. E05841 → H04885. */ onClearBounds={handleClearBounds}
        /* onSwitchToList của SearchMapSheet chuyển tới onSwitchToList. E05842. */ onSwitchToList={onSwitchToList}
        /* onSnapChange của SearchMapSheet chuyển tới onMapSheetSnapChange. E05843. */ onSnapChange={onMapSheetSnapChange}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEF4F1',
    position: 'relative',
  },
  webview: {
    flex: 1,
    backgroundColor: '#EEF4F1',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#EEF4F1',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingBottom: 140,
  },
  loadingText: {
    fontSize: 13,
    fontWeight: '600',
    color: c.textSecondary,
  },
  errorOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(250, 250, 247, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    paddingBottom: 160,
  },
  errorCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: c.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: c.border,
    padding: 20,
    alignItems: 'center',
    gap: 10,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: c.forestInk,
  },
  errorText: {
    fontSize: 13,
    lineHeight: 19,
    color: c.textSecondary,
    textAlign: 'center',
  },
  errorActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: c.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  listFallbackBtn: {
    backgroundColor: c.softMint,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  listFallbackText: {
    color: c.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  topOverlay: {
    position: 'absolute',
    top: 10,
    left: 14,
    right: 64,
    alignItems: 'flex-start',
    gap: 8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderWidth: 1,
    borderColor: c.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: authRadius.round,
    shadowColor: c.forestInk,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  statusPillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: c.forestInk,
  },
  searchAreaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: c.primary,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: authRadius.round,
    shadowColor: c.forestInk,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 5,
  },
  searchAreaText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  boundsActivePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderWidth: 1,
    borderColor: c.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: authRadius.round,
    shadowColor: c.forestInk,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  boundsActiveText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.primary,
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 7,
    maxWidth: '100%',
  },
  noticeText: {
    flex: 1,
    fontSize: 11.5,
    lineHeight: 16,
    color: c.forestInk,
  },
  controlsCol: {
    position: 'absolute',
    top: 10,
    right: 12,
    gap: 8,
    alignItems: 'center',
  },
  ctrlBtn: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: c.forestInk,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  ctrlBtnActive: {
    backgroundColor: c.primary,
    borderColor: c.primaryDark,
  },
  zoomGroup: {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 13,
    overflow: 'hidden',
    shadowColor: c.forestInk,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  zoomBtn: {
    width: 42,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomDivider: {
    height: 1,
    backgroundColor: c.border,
  },
});
