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
  const webRef = useRef<ComponentRef<typeof WebView> | null>(null);
  const mapUrl = searchMapPageUrl(
    process.env.EXPO_PUBLIC_PROPERTY_MAP_URL,
    process.env.EXPO_PUBLIC_API_URL || '',
    __DEV__
  );
  const [mapReady, setMapReady] = useState(false);
  const [tilesReady, setTilesReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [tileNotice, setTileNotice] = useState<string | null>(null);
  const [locateNotice, setLocateNotice] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [layerMode, setLayerMode] = useState<'street' | 'satellite'>('street');
  const [reloadNonce, setReloadNonce] = useState(0);
  const [pendingViewport, setPendingViewport] = useState<MapBounds | null>(null);
  const [viewportDirty, setViewportDirty] = useState(false);
  const hasFittedOnce = useRef(false);

  const visibleRooms = useMemo(
    () => filterRoomsInMapBounds(rooms, boundsFilter),
    [rooms, boundsFilter]
  );
  const groups = useMemo(
    () => groupRoomsByPropertyCoordinate(visibleRooms),
    [visibleRooms]
  );
  const unlocatedCount = useMemo(() => countUnlocatedRooms(rooms), [rooms]);

  const selectedGroup = useMemo(
    () => (selectedGroupId ? groups.find(g => g.id === selectedGroupId) ?? null : null),
    [groups, selectedGroupId]
  );

  const visibleError = mapError || (!mapUrl ? 'Ứng dụng chưa được cấu hình địa chỉ bản đồ VietMap.' : null);
  useEffect(() => {
    if (!mapUrl || tilesReady || mapError) return;
    const timer = setTimeout(() => setMapError(defaultMapError), mapReady ? 40_000 : 12_000);
    return () => clearTimeout(timer);
  }, [mapError, mapReady, mapUrl, reloadNonce, tilesReady]);

  const injectMapCall = useCallback((script: string) => {
    webRef.current?.injectJavaScript(`(function(){${script}})();true;`);
  }, []);

  // Push marker & origin updates to WebView WITHOUT remounting map or losing camera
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

  const handleSelectGroupFromSheet = (groupId: string | null) => {
    onSelectGroup(groupId);
    if (mapReady) {
      injectMapCall(
        `if (window.__NESThubMap) window.__NESThubMap.selectGroup(${JSON.stringify(groupId)}, ${Boolean(groupId)});`
      );
    }
  };

  const handleSearchThisArea = () => {
    if (!pendingViewport) return;
    void triggerHaptic('light');
    setViewportDirty(false);
    onApplyBoundsFilter(pendingViewport);
  };

  const handleClearBounds = () => {
    void triggerHaptic('light');
    setViewportDirty(false);
    onApplyBoundsFilter(null);
  };

  const handleRetryMap = () => {
    setMapError(null);
    setMapReady(false);
    setTilesReady(false);
    setTileNotice(null);
    setLocating(false);
    hasFittedOnce.current = false;
    setReloadNonce(n => n + 1);
  };

  const handleLocateMe = () => {
    if (!mapReady || locating) return;
    void triggerHaptic('light');
    setLocateNotice(null);
    setLocating(true);
    injectMapCall('if (window.__NESThubMap) window.__NESThubMap.locateUser();');
  };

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
        onShouldStartLoadWithRequest={request => request.url === mapUrl}
        onMessage={handleMessage}
        onError={() => setMapError(defaultMapError)}
        onHttpError={event => {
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
              {mapUrl && <AnimatedPressable style={s.retryBtn} onPress={handleRetryMap}>
                <Feather name="refresh-cw" size={14} color="#FFFFFF" />
                <Text style={s.retryBtnText}>Thử lại</Text>
              </AnimatedPressable>}
              <AnimatedPressable style={s.listFallbackBtn} onPress={onSwitchToList}>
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
              onPress={handleSearchThisArea}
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
            onPress={handleClearBounds}
          >
            <Feather name="crop" size={13} color={c.primary} />
            <Text style={s.boundsActiveText}>Đang xem vùng đã chọn</Text>
            <Feather name="x" size={14} color={c.primary} />
          </AnimatedPressable>
        )}

        {(locateNotice || tileNotice) && (
          <AnimatedPressable
            style={s.noticeBanner}
            onPress={() => {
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
            onPress={handleLocateMe}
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
            onPress={() => {
              void triggerHaptic('light');
              injectMapCall('if (window.__NESThubMap) window.__NESThubMap.fitAll(true);');
            }}
          >
            <Feather name="maximize" size={17} color={c.forestInk} />
          </AnimatedPressable>

          <AnimatedPressable
            style={[s.ctrlBtn, layerMode === 'satellite' && s.ctrlBtnActive]}
            accessibilityLabel={layerMode === 'satellite' ? 'Chuyển sang bản đồ đường phố' : 'Chuyển sang ảnh vệ tinh'}
            onPress={handleToggleLayer}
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
              onPress={() =>
                injectMapCall('if (window.__NESThubMap) window.__NESThubMap.zoomIn();')
              }
            >
              <Feather name="plus" size={18} color={c.forestInk} />
            </AnimatedPressable>
            <View style={s.zoomDivider} />
            <AnimatedPressable
              style={s.zoomBtn}
              accessibilityLabel="Thu nhỏ bản đồ"
              onPress={() =>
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
        onSelectGroup={handleSelectGroupFromSheet}
        onToggleFavorite={onToggleFavorite}
        onOpenDetail={onOpenDetail}
        onClearBounds={handleClearBounds}
        onSwitchToList={onSwitchToList}
        onSnapChange={onMapSheetSnapChange}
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
