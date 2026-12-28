/*
 * Module Bản đồ và địa chỉ · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý đăng ký · vị trí.
 * Phụ thuộc nội bộ gồm «tokens.ts», «registration-location-map.tsx», «accommodations.ts».
 * Điểm đọc đầu tiên gồm «systemMapUrl», «RegistrationLocationMap», «markFailed», «DeviceMap».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * registration-location-map.native.tsx · F01070 · docs/modules/M09.md.
 */
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import MapView, { Marker } from 'react-native-maps';
import { WebView } from 'react-native-webview';
import { Feather } from '@expo/vector-icons';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { getApiBase } from '@/services/accommodations';
import type { RegistrationMapProps } from './registration-location-map';

// Center the viewport over Hòa Lạc. A marker only appears after an explicit selection.
const areaCenter = { latitude: 21.0188, longitude: 105.5215 };
const mapPage = '/mobile-property-map.html';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «configured», «__DEV__», «!url?.hostname || url.origin.includes('@') || !url.pathname.endsWith(mapPage)».
 * Điểm gọi chính gồm «process.env.EXPO_PUBLIC_PROPERTY_MAP_URL.trim», «getApiBase», «url.origin.includes», «url.pathname.endsWith».
 * Xử lý lỗi qua «catch».
 */
function systemMapUrl() {
  const configured = process.env.EXPO_PUBLIC_PROPERTY_MAP_URL?.trim();
  try {
    const url = configured
      ? new URL(configured)
      : __DEV__ ? new URL(`http://${new URL(getApiBase()).hostname}:5173${mapPage}`) : null;
    if (!url?.hostname || url.origin.includes('@') || !url.pathname.endsWith(mapPage)) return null;
    if (url.protocol !== 'https:' && !(__DEV__ && url.protocol === 'http:')) return null;
    return `${url.origin}${url.pathname}`;
  } catch {
    return null;
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!page», «point», «!source».
 * Nhận «{ point, onSelect }: RegistrationMapProps» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [source]».
 * Điểm gọi chính gồm «useState», «useRef», «Boolean», «point.latitude.toFixed», «point.longitude.toFixed».
 * Các lời gọi cập nhật gồm «setTimeout», «setFailed».
 * Trả về cây giao diện cho React render.
 */
export function RegistrationLocationMap({ point, onSelect }: RegistrationMapProps) {
  const [page] = useState(systemMapUrl);
  const [source] = useState(() => {
    if (!page) return null;
    return { uri: point ? `${page}?lat=${point.latitude}&lng=${point.longitude}` : page };
  });
  /* Trạng thái «failed» được cập nhật qua «setFailed» trong «RegistrationLocationMap». K04563 · Nơi đặt lại gồm markFailed. */
  const [failed, setFailed] = useState(false);
  /* Trạng thái «ready» được cập nhật qua «setReady». */
  const [ready, setReady] = useState(false);
  /* Giữ «timer» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* Hiệu ứng liên quan đến «setTimeout», «setFailed», «clearTimeout» khi phụ thuộc thay đổi, gồm «source». Hàm trả về phụ trách dọn dẹp. K04566 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    if (!source) return;
    const timeout = setTimeout(() => setFailed(true), 10_000);
    timer.current = timeout;
    return () => clearTimeout(timeout);
  }, [source]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «timer.current».
   * Điểm gọi chính gồm «clearTimeout».
   * Các lời gọi cập nhật gồm «setFailed».
   * H04619 nhận thao tác từ E05271, E05272, E05273.
   */
  function markFailed() {
    if (timer.current) clearTimeout(timer.current);
    setFailed(true);
  }

  const systemMap = Boolean(source && !failed);
  return (
    <View style={s.mapWrap}>
      {systemMap && source ? (
        <View style={s.mapFrame}>
          <WebView
            accessibilityLabel="Bản đồ hệ thống NestHub"
            source={source}
            incognito
            sharedCookiesEnabled={false}
            thirdPartyCookiesEnabled={false}
            mixedContentMode="never"
            allowFileAccess={false}
            setSupportMultipleWindows={false}
            nestedScrollEnabled
            originWhitelist={['*']}
            /* hiển thị phụ thuộc nhánh của systemMap && source. E05270. */ onShouldStartLoadWithRequest={request => request.url.split(/[?#]/)[0] === page}
            /* hiển thị phụ thuộc nhánh của systemMap && source · xét timer.current · cập nhật qua setFailed. E05271 → H04619. */ onError={markFailed}
            /* hiển thị phụ thuộc nhánh của systemMap && source · xét timer.current · cập nhật qua setFailed. E05272 → H04619. */ onHttpError={event => {
              if (event.nativeEvent.url.split(/[?#]/)[0] === page) markFailed();
            }}
            /* hiển thị phụ thuộc nhánh của systemMap && source · xét timer.current · cập nhật qua setReady, setFailed. E05273 → H04619. */ onMessage={event => {
              if (event.nativeEvent.url.split(/[?#]/)[0] !== page) return;
              try {
                const { type, latitude, longitude } = JSON.parse(event.nativeEvent.data);
                if (type === 'property-map-ready') {
                  if (timer.current) clearTimeout(timer.current);
                  setReady(true);
                } else if (type === 'property-map-error') {
                  markFailed();
                } else if (type === 'property-pin' && Number.isFinite(latitude) &&
                    Number.isFinite(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180) {
                  onSelect({ latitude, longitude });
                }
              } catch {
                // Ignore messages outside the map's data contract.
              }
            }}
          />
          {!ready && (
            <View style={s.mapLoading} pointerEvents="none">
              <ActivityIndicator color={c.primary} />
              <Text style={s.notice}>Đang mở bản đồ hệ thống…</Text>
            </View>
          )}
        </View>
      ) : (
        <>
          {failed && <Text style={s.notice}>Chưa mở được bản đồ hệ thống. Bạn vẫn có thể dùng bản đồ thiết bị hoặc tra địa chỉ.</Text>}
          <DeviceMap point={point} /* hiển thị phụ thuộc nhánh của systemMap && source. E05274. */ onSelect={onSelect} />
        </>
      )}
      {(point || systemMap) && (
        <View style={s.hintRow}>
          <Feather name="crosshair" size={13} color={c.primary} />
          <Text style={s.hintText}>
            {point
              ? `Đã ghim ${point.latitude.toFixed(6)}, ${point.longitude.toFixed(6)} · Kéo ghim để chỉnh`
              : 'Chạm lên bản đồ để đặt ghim vị trí nhà trọ'}
          </Text>
        </View>
      )}
    </View>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
 * Nhận «{ point, onSelect }: RegistrationMapProps» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function DeviceMap({ point, onSelect }: RegistrationMapProps) {
  if (
    Platform.OS === 'android' &&
    Constants.executionEnvironment !== 'storeClient' &&
    Constants.expoConfig?.extra?.androidRegistrationMap !== true
  ) {
    return (
      <View style={s.fallbackCard}>
        <Feather name="map" size={22} color={c.primary} />
        <Text style={s.fallbackText}>
          Bản đồ chưa được cấu hình trên bản build này. Bạn vẫn có thể mở mục “Dán liên kết hoặc tọa
          độ” bên dưới hoặc quay lại dùng địa chỉ nhập tay.
        </Text>
      </View>
    );
  }

  return (
    <View style={s.mapWrap}>
      <View style={s.mapFrame}>
        <MapView
          accessibilityLabel="Bản đồ chọn vị trí nhà trọ"
          style={s.map}
          initialRegion={{ ...(point || areaCenter), latitudeDelta: 0.022, longitudeDelta: 0.022 }}
          /* onPress của MapView chuyển tới onSelect. E05275. */ onPress={event => onSelect(event.nativeEvent.coordinate)}
        >
          {point && (
            <Marker
              draggable
              coordinate={point}
              /* hiển thị phụ thuộc point. E05276. */ onDragEnd={event => onSelect(event.nativeEvent.coordinate)}
            />
          )}
        </MapView>
      </View>
      {!point && <Text style={s.notice}>Chạm lên bản đồ để đặt ghim vị trí nhà trọ</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  mapWrap: {
    gap: 8,
  },
  mapFrame: {
    height: 360,
    borderRadius: authRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: '#EEF4F1',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  mapLoading: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  notice: {
    fontSize: 12,
    lineHeight: 17,
    color: c.textSecondary,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 2,
  },
  hintText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: c.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  fallbackCard: {
    backgroundColor: c.surface,
    borderRadius: authRadius.xl,
    borderWidth: 1,
    borderColor: c.border,
    padding: 18,
    alignItems: 'center',
    gap: 8,
  },
  fallbackText: {
    fontSize: 13,
    lineHeight: 20,
    color: c.textSecondary,
    textAlign: 'center',
  },
});
