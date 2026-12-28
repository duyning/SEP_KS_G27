/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý «home-header».
 * Phụ thuộc nội bộ gồm «tokens.ts», «favorite-header-button.tsx», «animated-pressable.tsx», «auth-context.tsx».
 * Được tham chiếu từ «tenant-home.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HomeHeaderProps», «HomeHeader», «handleNavigateLogin», «handleNotificationPress».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * home-header.tsx · F01035 · docs/modules/M04.md.
 */
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuth } from '@/context/auth-context';
import { authColors, authRadius, authSpacing } from '@/components/auth/tokens';
import { FavoriteHeaderButton } from '@/components/favorites/favorite-header-button';
import { AnimatedPressable } from './animated-pressable';

const NESTHUB_LOGO = require('@/assets/images/nesthub-icon.png');

/* Khai báo cấu trúc dữ liệu dùng cho khởi chạy, giao diện chung và kiểm thử. */
interface HomeHeaderProps {
  onLocationPress?: () => void;
  onNotificationPress?: () => void;
  onLoginPress?: () => void;
  unreadNotifications?: number;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «user», «unreadNotifications > 9».
 * Nhận «{ onLocationPress, onNotificationPress, onLoginPress, unreadNotifications = 0, }: HomeHeaderProps» từ bên gọi.
 * Điểm gọi chính gồm «useAuth», «FadeInDown.duration».
 * Trả về cây giao diện cho React render.
 */
export function HomeHeader({
  onLocationPress,
  onNotificationPress,
  onLoginPress,
  unreadNotifications = 0,
}: HomeHeaderProps) {
  const { user } = useAuth();

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «onLoginPress».
   * Điểm gọi chính gồm «onLoginPress», «router.push».
   * H04405 nhận thao tác từ E04745.
   */
  const handleNavigateLogin = () => {
    if (onLoginPress) {
      onLoginPress();
    } else {
      router.push('/login');
    }
  };


  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!user», «onNotificationPress».
   * Điểm gọi chính gồm «Alert.alert», «onNotificationPress».
   * H04406 nhận thao tác từ E04744.
   */
  const handleNotificationPress = () => {
    if (!user) {
      Alert.alert(
        'Thông báo',
        'Vui lòng đăng nhập để nhận thông báo mới nhất về phòng trọ.',
        [
          { text: 'Để sau', style: 'cancel' },
          { text: 'Đăng nhập', onPress: handleNavigateLogin },
        ]
      );
      return;
    }
    if (onNotificationPress) {
      onNotificationPress();
    } else {
      Alert.alert('Thông báo', 'Bạn không có thông báo mới.');
    }
  };


  return (
    <Animated.View entering={FadeInDown.duration(260)} style={styles.container}>
      {/* Left side: NestHub brand logo + active area */}
      <AnimatedPressable
        /* onPress của AnimatedPressable chuyển tới onLocationPress. E04743. Tra nơi truyền E04769. */ onPress={onLocationPress}
        style={styles.locationGroup}
        accessibilityLabel="NestHub — Khu vực tìm kiếm: Hòa Lạc, Hà Nội"
      >
        <Image
          source={NESTHUB_LOGO}
          style={styles.logoImg}
          contentFit="contain"
          accessibilityLabel="Logo NestHub"
        />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.brandName} numberOfLines={1}>NestHub</Text>
          <View style={styles.locationTitleRow}>
            <Feather name="map-pin" size={12} color={authColors.primary} />
            <Text style={styles.locationTitle} numberOfLines={1}>Hòa Lạc, Hà Nội</Text>
          </View>
        </View>
      </AnimatedPressable>

      {/* Right side: Favorite Header Button + Notification (Logged in) or Login (Guest) */}
      <View style={styles.rightGroup}>
        <FavoriteHeaderButton />
        {user ? (
          <AnimatedPressable
            /* hiển thị phụ thuộc nhánh của user · xét !user. E04744 → H04406. Tra nơi truyền E04770. */ onPress={handleNotificationPress}
            style={styles.iconButton}
            accessibilityLabel="Thông báo"
          >
            <Feather name="bell" size={20} color={authColors.forestInk} />
            {unreadNotifications > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.badgeText}>
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </Text>
              </View>
            )}
          </AnimatedPressable>
        ) : (
          <AnimatedPressable
            /* hiển thị phụ thuộc nhánh của user · xét onLoginPress. E04745 → H04405. */ onPress={handleNavigateLogin}
            style={styles.loginButton}
            accessibilityLabel="Đăng nhập tài khoản"
          >
            <Feather name="user" size={15} color={authColors.surface} />
            <Text style={styles.loginButtonText}>Đăng nhập</Text>
          </AnimatedPressable>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: authSpacing.sm,
    paddingHorizontal: authSpacing.xl,
  },
  locationGroup: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoImg: {
    width: 36,
    height: 36,
    borderRadius: 10,
  },
  brandName: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '800',
    color: authColors.forestInk,
  },
  locationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 1,
  },
  locationTitle: {
    flexShrink: 1,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    color: authColors.forestInk,
  },
  rightGroup: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: authColors.primary,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: authRadius.lg,
    minHeight: 44,
    boxShadow: '0px 3px 8px rgba(8, 107, 98, 0.16)',
  },
  loginButtonText: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '700',
    color: authColors.surface,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: authRadius.round,
    backgroundColor: authColors.surface,
    borderWidth: 1,
    borderColor: authColors.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: authColors.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: authColors.surface,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 11,
  },
});


