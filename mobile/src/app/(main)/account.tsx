/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho tài khoản.
 * Phụ thuộc nội bộ gồm «inline-error.tsx», «primary-button.tsx», «tokens.ts», «animated-pressable.tsx», «index.ts», «profile-ui.tsx», «auth-context.tsx».
 * Điểm đọc đầu tiên gồm «ProfileScreen», «syncOnboarding», «hostEntry», «switchWorkspace», «logout».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * account.tsx · F00949 · docs/modules/M04.md. Mở qua /account. Kiểm tra layout và phiên theo màn hình.
 */
import { useHostMode } from '@/context/host-mode-context';
import Constants from 'expo-constants';
import { type Href, router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { authColors as c } from '@/components/auth/tokens';
import { PrimaryButton } from '@/components/auth/primary-button';
import { InlineError } from '@/components/auth/inline-error';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { LOADING_MESSAGES, useLoading } from '@/components/loading';
import { ConfirmDialog, ProfileMenuRow, ProfilePage, ProfileSkeleton, UserAvatar, profileStyles as p, roleLabels } from '@/components/profile/profile-ui';
import { useAuth } from '@/context/auth-context';
import { tokenStore } from '@/services/auth';
import {
  resolveOnboardingBannerState,
  type HostOnboardingCurrent,
} from '@/services/host-onboarding';
import { hasOnboardingDraft } from '@/services/host-onboarding-draft';
import { fetchOnboardingCurrent } from '@/services/host-onboarding-upload';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «user?.role==='ROOM_HOST'&&isHostMode», «!user», «loading && !user».
 * Hook và phụ thuộc trực tiếp gồm «useFocusEffect», «useCallback [user]», «useMemo [user, onboardingCurrent, hasDraft]».
 * Điểm gọi chính gồm «useHostMode», «useAuth», «useLoading», «useState», «useRef», «syncOnboarding».
 * Trả về cây giao diện cho React render.
 */
export default function ProfileScreen() {
  const { isHostMode, setDiscovery } = useHostMode();
  const { user, loading, sessionError, retry, signOut } = useAuth();
  const { startLoading, stopLoading, withLoading } = useLoading();
  /* Trạng thái «confirm» được cập nhật qua «setConfirm». K03293 · Nơi đặt lại gồm logout. */
  const [confirm, setConfirm] = useState(false);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K03294 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm logout. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError». K03295 · Nơi đặt lại gồm logout. */
  const [error, setError] = useState<string | null>(null);
  /* Trạng thái «onboardingCurrent» được cập nhật qua «setOnboardingCurrent». K03296 · Nơi đặt lại gồm syncOnboarding. */
  const [onboardingCurrent, setOnboardingCurrent] = useState<HostOnboardingCurrent | null>(null);
  /* Trạng thái «hasDraft» được cập nhật qua «setHasDraft». K03297 · Nơi đặt lại gồm syncOnboarding. */
  const [hasDraft, setHasDraft] = useState(false);
  /* Giữ «lock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lock = useRef(false);

  useFocusEffect(
    useCallback(() => {
      let ignore = false;
      const controller = new AbortController();

      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «!user || user.role !== 'USER'», «!ignore», «ignore».
       * Điểm gọi chính gồm «Promise.all», «tokenStore.get», «hasOnboardingDraft», «fetchOnboardingCurrent».
       * Các lời gọi cập nhật gồm «setOnboardingCurrent», «setHasDraft».
       * Xử lý lỗi qua «catch».
       * Điểm gọi trong mã gồm «ProfileScreen».
       * H03846 được tham chiếu từ ProfileScreen.
       */
      async function syncOnboarding() {
        if (!user || user.role !== 'USER') {
          if (!ignore) {
            setOnboardingCurrent(null);
            setHasDraft(false);
          }
          return;
        }
        try {
          const [token, draftExists] = await Promise.all([
            tokenStore.get(),
            hasOnboardingDraft(user.userId),
          ]);
          if (ignore) return;
          setHasDraft(draftExists);
          if (!token) {
            setOnboardingCurrent(null);
            return;
          }
          const current = await fetchOnboardingCurrent(token, controller.signal);
          if (!ignore) setOnboardingCurrent(current);
        } catch {
          /* Ignore non-blocking status check error on Account screen. */
        }
      }

      void syncOnboarding();
      return () => {
        ignore = true;
        controller.abort();
      };
    }, [user])
  );

  /* Tính lại «hostEntry» khi phụ thuộc thay đổi, gồm «user», «onboardingCurrent», «hasDraft». */
  /* Điểm gọi chính gồm «resolveOnboardingBannerState». */
  const hostEntry = useMemo(
    () =>
      resolveOnboardingBannerState({
        user,
        current: onboardingCurrent,
        hasLocalDraft: hasDraft,
      }),
    [user, onboardingCurrent, hasDraft]
  );

  /*
   * Điểm gọi chính gồm «startLoading», «router.replace», «stopLoading».
   * Nhận «toDiscovery: boolean» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDiscovery», «setTimeout».
   * H03848 nhận thao tác từ E03647, E03656, E03666.
   */
  const switchWorkspace = (toDiscovery: boolean) => {
    const taskId = startLoading({
      message: LOADING_MESSAGES.switchWorkspace,
      mode: 'overlay',
      immediate: true,
    });
    setDiscovery(toDiscovery);
    router.replace('/home');
    setTimeout(() => {
      stopLoading(taskId);
    }, 120);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current», «err instanceof Error», «!await tokenStore.get()».
   * Điểm gọi chính gồm «withLoading», «signOut», «tokenStore.get».
   * Các lời gọi cập nhật gồm «setBusy», «setError», «setConfirm».
   * Xử lý lỗi qua «err», «catch».
   * H03849 nhận thao tác từ E03650, E03668.
   */
  const logout = async () => {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError(null);
    try {
      await withLoading(
        async () => {
          await signOut();
        },
        { message: LOADING_MESSAGES.signingOut, mode: 'overlay' }
      );
      setConfirm(false);
    }
    catch (err) {
      const message = err instanceof Error ? err.message : 'Không thể đăng xuất. Vui lòng thử lại.';
      setConfirm(false); setError(message);
      // The existing auth flow clears local state even if remote logout fails.
      // Preserve its error, and let the guest overview replace private identity.
      try { if (!await tokenStore.get()) setError(`Phiên trên thiết bị đã đóng. ${message}`); } catch { /* Existing auth error is shown. */ }
    } finally { lock.current = false; setBusy(false); }
  };
  if(user?.role==='ROOM_HOST'&&isHostMode)return <ProfilePage title="Cá nhân" rootTab>
    <InlineError message={error}/>
    <View style={s.hostIdentity}><UserAvatar name={user.fullName} uri={user.avatar} size={64}/><View style={{flex:1,minWidth:0,gap:4}}><Text style={[s.name,{color:c.surface}]}>{user.fullName}</Text><Text style={[s.email,{color:c.softMint}]}>{user.email}</Text><Text style={[s.role,{color:c.softMint}]}>{roleLabels[user.role]}</Text></View></View>
    <View style={p.group}><ProfileMenuRow icon="user" title="Thông tin cá nhân" /* «Thông tin cá nhân» · điểm xử lý router.push. E03645. */ onPress={()=>router.push('/account/edit')}/><View style={p.divider}/><ProfileMenuRow icon="lock" title="Đổi mật khẩu" /* «Đổi mật khẩu» · điểm xử lý router.push. E03646. */ onPress={()=>router.push('/account/security')}/></View>
    <View style={p.group}><ProfileMenuRow icon="search" title="Chuyển sang tìm phòng" subtitle="Khám phá và xem phòng đã lưu" /* «Chuyển sang tìm phòng» · cập nhật qua setDiscovery, setTimeout. E03647 → H03848. */ onPress={()=>{switchWorkspace(true);}}/></View>
    <View style={[p.group,{marginTop:4}]}><ProfileMenuRow icon="log-out" title="Đăng xuất" danger disabled={loading||busy} /* «Đăng xuất» · khóa khi loading||busy · cập nhật qua setConfirm. E03648. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={()=>setConfirm(true)}/></View>
    {confirm&&<ConfirmDialog title="Đăng xuất tài khoản?" description="Phiên làm việc và dữ liệu riêng trên thiết bị sẽ được đóng." confirmLabel="Đăng xuất" cancelLabel="Ở lại" busy={busy} /* «Đăng xuất tài khoản?» · hiển thị phụ thuộc confirm · cập nhật qua setConfirm. E03649. Setter cục bộ, xem effect khi giá trị đổi. */ onCancel={()=>setConfirm(false)} /* «Đăng xuất tài khoản?» · hiển thị phụ thuộc confirm · xét lock.current · cập nhật qua setBusy, setError, setConfirm. E03650 → H03849. */ onConfirm={()=>{void logout();}}/>}
  </ProfilePage>;
  return <ProfilePage title="Tài khoản" rootTab>
    <InlineError message={error || (!user ? sessionError : null)} />
    {loading && !user ? <ProfileSkeleton /> : !user && sessionError ? <View style={{ gap: 16 }}><Text style={p.hint}>Chưa thể xác nhận phiên đăng nhập. Thử tải lại khi có kết nối.</Text><PrimaryButton title="Thử lại" /* «Thử lại» · hiển thị phụ thuộc nhánh của !user && sessionError. E03651. */ onPress={() => { void retry(); }} /></View> : !user ? <View style={s.guest}>
      <UserAvatar size={76} /><Text style={s.guestTitle}>Chào mừng đến với NestHub</Text><Text style={s.guestDescription}>Đăng nhập để lưu phòng yêu thích và quản lý lịch hẹn của bạn.</Text><PrimaryButton title="Đăng nhập" /* «Đăng nhập» · hiển thị phụ thuộc nhánh của !user. E03652. */ onPress={() => router.push('/login')} /><AnimatedPressable style={s.register} /* hiển thị phụ thuộc nhánh của !user. E03653. */ onPress={() => router.push('/register')}><Text style={s.edit}>Tạo tài khoản</Text></AnimatedPressable>
      <View style={p.group}>
        <ProfileMenuRow
          icon="home"
          title="Trở thành chủ trọ"
          subtitle="Đăng nhập để đăng ký đối tác & nhà trọ đầu tiên"
          /* «Trở thành chủ trọ» · hiển thị phụ thuộc nhánh của !user. E03654. */ onPress={() => router.push('/login?redirect=%2Fbecome-host')}
        />
      </View>
    </View> : <View style={{ gap: 24 }}>
      <AnimatedPressable accessibilityLabel="Chỉnh sửa hồ sơ" scaleTo={0.98} /* hiển thị phụ thuộc nhánh của !user. E03655. */ onPress={() => router.push('/account/edit')} style={s.identity}>
        <UserAvatar name={user.fullName} uri={user.avatar} />
        <View style={{ flex: 1, minWidth: 0, gap: 4 }}><Text style={s.name}>{user.fullName}</Text><Text style={s.email}>{user.email}</Text><Text style={s.role}>{roleLabels[user.role]}</Text><Text style={s.edit}>Chỉnh sửa hồ sơ</Text></View>
      </AnimatedPressable>
      <Text style={p.sectionLabel}>QUẢN LÝ TÀI KHOẢN</Text>{user.role === 'ROOM_HOST' && <ProfileMenuRow icon="home" title="Quản lý nhà trọ" /* «Quản lý nhà trọ» · hiển thị phụ thuộc user.role === 'ROOM_HOST' · cập nhật qua setDiscovery, setTimeout. E03656 → H03848. */ onPress={() => { switchWorkspace(false); }} />}
      {user.role === 'USER' && hostEntry.visible && (
        <View style={p.group}>
          <ProfileMenuRow
            icon="award"
            title={
              hostEntry.state === 'pending'
                ? 'Hồ sơ đối tác đang thẩm định'
                : hostEntry.state === 'needs_supplement'
                  ? 'Bổ sung hồ sơ đối tác chủ trọ'
                  : hostEntry.state === 'draft'
                    ? 'Tiếp tục đăng ký làm chủ trọ'
                    : 'Trở thành chủ trọ'
            }
            subtitle={hostEntry.ctaLabel}
            /* hiển thị phụ thuộc user.role === 'USER' && hostEntry.visible. E03657. */ onPress={() => router.push('/become-host')}
          />
        </View>
      )}
      <View style={p.group}>
        {['USER', 'ROOM_HOST'].includes(user.role) && <>
          <ProfileMenuRow icon="file-text" title="Phiếu thu & thanh toán" subtitle="Xem tiền phòng, điện nước đã chốt và lịch sử thanh toán" /* «Phiếu thu & thanh toán» · hiển thị phụ thuộc ['USER', 'ROOM_HOST'].includes(user.role). E03658. */ onPress={() => router.push('/bills' as Href)} />
          <View style={p.divider} />
          <ProfileMenuRow icon="calendar" title="Lịch xem phòng" subtitle="Theo dõi và quản lý cuộc hẹn với chủ trọ" /* «Lịch xem phòng» · hiển thị phụ thuộc ['USER', 'ROOM_HOST'].includes(user.role). E03659. */ onPress={() => router.push('/viewings' as Href)} />
          <View style={p.divider} />
          <ProfileMenuRow icon="briefcase" title="Dịch vụ Hòa Lạc" subtitle="Chuyển trọ, giặt là, vệ sinh, sửa chữa" /* «Dịch vụ Hòa Lạc» · hiển thị phụ thuộc ['USER', 'ROOM_HOST'].includes(user.role). E03660. */ onPress={() => router.navigate('/services' as Href)} />
          <View style={p.divider} />
          <ProfileMenuRow icon="clipboard" title="Yêu cầu dịch vụ" subtitle="Theo dõi các yêu cầu dịch vụ đã gửi" /* «Yêu cầu dịch vụ» · hiển thị phụ thuộc ['USER', 'ROOM_HOST'].includes(user.role). E03661. */ onPress={() => router.push('/services/requests' as Href)} />
          <View style={p.divider} />
          <ProfileMenuRow icon="heart" title="Phòng đã lưu" subtitle="Những nơi ở bạn đang quan tâm" /* «Phòng đã lưu» · hiển thị phụ thuộc ['USER', 'ROOM_HOST'].includes(user.role). E03662. */ onPress={() => router.push('/favorites')} />
          <View style={p.divider} />
        </>}
        <ProfileMenuRow icon="user" title="Thông tin cá nhân" subtitle="Tên, liên hệ và khu vực ưu tiên" /* «Thông tin cá nhân» · hiển thị phụ thuộc nhánh của !user. E03663. */ onPress={() => router.push('/account/edit')} />
        <View style={p.divider} />
        <ProfileMenuRow icon="lock" title="Bảo mật & mật khẩu" subtitle="Cập nhật mật khẩu đăng nhập" /* «Bảo mật & mật khẩu» · hiển thị phụ thuộc nhánh của !user. E03664. */ onPress={() => router.push('/account/security')} />
      </View>
      <View style={p.group}><ProfileMenuRow icon="log-out" title="Đăng xuất" danger disabled={loading || busy} /* «Đăng xuất» · khóa khi loading || busy · hiển thị phụ thuộc nhánh của !user · cập nhật qua setConfirm. E03665. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setConfirm(true)} /></View>
    </View>}
    {user?.role==='ROOM_HOST' && <ProfileMenuRow icon="search" title={isHostMode?'Chuyển sang tìm phòng':'Về quản lý nhà trọ'} /* «isHostMode?'Chuyển sang tìm phòng':'Về quản lý nhà trọ'» · hiển thị phụ thuộc user?.role==='ROOM_HOST' · cập nhật qua setDiscovery, setTimeout. E03666 → H03848. */ onPress={()=>{switchWorkspace(isHostMode);}}/>}
    {!!Constants.expoConfig?.version && <Text style={s.version}>NestHub · Phiên bản {Constants.expoConfig.version}</Text>}
    {confirm && <ConfirmDialog title="Đăng xuất tài khoản?" description="Bạn có chắc chắn muốn đăng xuất khỏi NestHub?" confirmLabel="Đăng xuất" busy={busy} /* «Đăng xuất tài khoản?» · hiển thị phụ thuộc confirm · cập nhật qua setConfirm. E03667. Setter cục bộ, xem effect khi giá trị đổi. */ onCancel={() => setConfirm(false)} /* «Đăng xuất tài khoản?» · hiển thị phụ thuộc confirm · xét lock.current · cập nhật qua setBusy, setError, setConfirm. E03668 → H03849. */ onConfirm={() => { void logout(); }} />}
  </ProfilePage>;
}
const s = StyleSheet.create({
  hostIdentity:{backgroundColor:c.primary,borderRadius:18,padding:20,flexDirection:'row',alignItems:'center',gap:16},
  identity: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 8 }, name: { fontSize: 22, lineHeight: 29, fontWeight: '700', color: c.forestInk }, email: { fontSize: 13, lineHeight: 20, color: c.textSecondary }, role: { fontSize: 12, lineHeight: 18, color: c.textSecondary }, edit: { color: c.primary, fontSize: 14, fontWeight: '600', lineHeight: 22 }, version: { fontSize: 12, color: c.textMuted, textAlign: 'center', marginTop: 8, marginBottom: 8 }, guest: { gap: 20, paddingVertical: 16 }, guestTitle: { fontSize: 25, lineHeight: 33, fontWeight: '700', color: c.forestInk }, guestDescription: { fontSize: 15, lineHeight: 24, color: c.textSecondary }, register: { minHeight: 48, justifyContent: 'center', alignItems: 'center' },
});



