/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho «edit».
 * Phụ thuộc nội bộ gồm «auth-input.tsx», «inline-error.tsx», «primary-button.tsx», «tokens.ts», «animated-pressable.tsx», «phone-otp-dialog.tsx», «private-profile-gate.tsx».
 * Điểm đọc đầu tiên gồm «EditProfileScreen», «EditProfileForm», «update», «pickAvatar», «save», «normalize».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * edit.tsx · F00958 · docs/modules/M04.md. Mở qua /account/edit. Kiểm tra layout và phiên theo màn hình. Các thao tác có thể đi qua A00260, A00023.
 */
import { useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { usePreventRemove } from 'expo-router';
import { useAuth } from '@/context/auth-context';
import { AuthInput } from '@/components/auth/auth-input';
import { InlineError } from '@/components/auth/inline-error';
import { PrimaryButton } from '@/components/auth/primary-button';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { ConfirmDialog, ProfilePage, UserAvatar, profileStyles as p } from '@/components/profile/profile-ui';
import { PrivateProfileGate } from '@/components/profile/private-profile-gate';
import { AuthError, AuthFieldErrors, AuthUser, ProfileValues, PhoneChallenge, validateProfile } from '@/services/auth';
import { authColors as c } from '@/components/auth/tokens';
import {PhoneOtpDialog} from '@/components/profile/phone-otp-dialog';

/*
 * Điểm gọi chính gồm «useAuth».
 * Trả về cây giao diện cho React render.
 */
export default function EditProfileScreen() {
  const { user } = useAuth();
  return <PrivateProfileGate title="Chỉnh sửa hồ sơ">{user && <EditProfileForm key={user.userId} user={user} />}</PrivateProfileGate>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «picking», «user.googleAccount».
 * Nhận «{ user }: { user: AuthUser }» từ bên gọi.
 * Điểm gọi chính gồm «useAuth», «useState», «useRef», «some», «usePreventRemove».
 * Các lời gọi cập nhật gồm «setDiscard».
 * Trả về cây giao diện cho React render.
 */
function EditProfileForm({ user }: { user: AuthUser }) {
  const { updateProfile,sendPhoneOtp } = useAuth();
  const initial = { fullName: user.fullName, phoneNumber: user.phoneNumber || '', organization: user.organization || '', preferredArea: user.preferredArea || '', avatar: user.avatar || '' };
  /* Trạng thái «phoneChallenge» được cập nhật qua «setPhoneChallenge». K03374 · Nơi đặt lại gồm save. */
  const [phoneChallenge,setPhoneChallenge]=useState<(PhoneChallenge&{payload:ProfileValues;normalized:typeof initial})|null>(null);
  /* Trạng thái «form» được cập nhật qua «setForm». K03375 · Nơi đặt lại gồm update, save. */
  const [form, setForm] = useState(initial);
  /* Trạng thái «baseline» được cập nhật qua «setBaseline». K03376 · Nơi đặt lại gồm save. */
  const [baseline, setBaseline] = useState(initial);
  /* Trạng thái «errors» được cập nhật qua «setErrors». K03377 · Nơi đặt lại gồm update, pickAvatar, save. */
  const [errors, setErrors] = useState<AuthFieldErrors>({});
  /* Trạng thái «message» được cập nhật qua «setMessage». K03378 · Nơi đặt lại gồm update, pickAvatar, save. */
  const [message, setMessage] = useState<string | null>(null);
  /* Trạng thái «success» được cập nhật qua «setSuccess». K03379 · Nơi đặt lại gồm update, save. */
  const [success, setSuccess] = useState(false);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K03380 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm save. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «picking» được cập nhật qua «setPicking». K03381 · Nơi đặt lại gồm pickAvatar. */
  const [picking, setPicking] = useState(false);
  /* Trạng thái «discard» được cập nhật qua «setDiscard» trong «EditProfileForm». */
  const [discard, setDiscard] = useState<(() => void) | null>(null);
  /* Trạng thái «allowLeave» được cập nhật qua «setAllowLeave». */
  const [allowLeave, setAllowLeave] = useState(false);
  /* Giữ «lock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lock = useRef(false);
  const dirty = (Object.keys(form) as (keyof typeof form)[]).some(key => form[key] !== baseline[key]);
  usePreventRemove((dirty && !allowLeave) || busy, ({ repeat }) => {
    if (busy) return;
    setDiscard(() => () => { setAllowLeave(true); repeat(); });
  });
  /*
   * Đồng bộ hoặc cập nhật «update» trong phạm vi «edit.tsx».
   * Nhận «key: keyof typeof form», «value: string» từ bên gọi.
   * Các lời gọi cập nhật gồm «setForm», «setErrors», «setMessage», «setSuccess».
   * Điểm gọi trong mã gồm «pickAvatar».
   * H03907 nhận thao tác từ E03764, E03765, E03766.
   */
  const update = (key: keyof typeof form, value: string) => { setForm(previous => ({ ...previous, [key]: value })); setErrors(previous => ({ ...previous, [key]: undefined })); setMessage(null); setSuccess(false); };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «picking || busy», «result.canceled», «!data».
   * Điểm gọi chính gồm «ImagePicker.launchImageLibraryAsync», «data.endsWith», «data.startsWith», «update».
   * Các lời gọi cập nhật gồm «setPicking», «setMessage», «setErrors».
   * Xử lý lỗi qua «Error», «err».
   * H03908 nhận thao tác từ E03763.
   */
  const pickAvatar = async () => {
    if (picking || busy) return;
    setPicking(true); setMessage(null);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], base64: true, quality: 0.75 });
      if (result.canceled) return;
      const data = result.assets[0].base64;
      if (!data) throw new Error('Không đọc được ảnh. Vui lòng chọn ảnh khác.');
      const bytes = data.length * 3 / 4 - (data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0);
      const mime = data.startsWith('/9j/') ? 'jpeg' : data.startsWith('iVBORw0KGgo') ? 'png' : data.startsWith('UklGR') ? 'webp' : null;
      if (!mime || bytes > 2621440) throw new Error('Chọn ảnh JPG, PNG hoặc WebP tối đa 2,5 MB.');
      update('avatar', `data:image/${mime};base64,${data}`);
    } catch (err) { setErrors(previous => ({ ...previous, avatar: err instanceof Error ? err.message : 'Không thể mở thư viện ảnh.' })); }
    finally { setPicking(false); }
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current || picking || !dirty», «normalized.avatar !== baseline.avatar», «baseline.phoneNumber && !normalized.phoneNumber».
   * Điểm gọi chính gồm «form.fullName.trim», «form.phoneNumber.trim», «form.organization.trim», «form.preferredArea.trim», «validateProfile», «normalize».
   * Các lời gọi cập nhật gồm «setErrors», «setMessage», «setSuccess», «setBusy», «setPhoneChallenge», «setForm».
   * Xử lý lỗi qua «err».
   * H03909 nhận thao tác từ E03762.
   */
  const save = async () => {
    if (lock.current || picking || !dirty) return;
    const normalized = { ...form, fullName: form.fullName.trim(), phoneNumber: form.phoneNumber.trim(), organization: form.organization.trim(), preferredArea: form.preferredArea.trim() };
    const payload: ProfileValues = { ...normalized, avatar: normalized.avatar !== baseline.avatar ? normalized.avatar : undefined };
    const validation = validateProfile(payload);
    if (baseline.phoneNumber && !normalized.phoneNumber) validation.phoneNumber = 'Máy chủ chưa hỗ trợ xóa số điện thoại đã lưu. Bạn có thể đổi sang số khác.';
    setErrors(validation); setMessage(null); setSuccess(false);
    if (Object.keys(validation).length) return;
    lock.current = true; setBusy(true);
    try {
      /*
       * Điểm gọi chính gồm «replace».
       * Nhận «phone?:string» từ bên gọi.
       * Điểm gọi trong mã gồm «save».
       * H03910 được tham chiếu từ save.
       */
      const normalize=(phone?:string)=>(phone||'').replace(/^\+84/,'0');
      if(user.googleAccount&&normalized.phoneNumber&&normalize(normalized.phoneNumber)!==normalize(user.phoneNumber)){
        setPhoneChallenge({...await sendPhoneOtp(normalized.phoneNumber),payload,normalized});
      }else{await updateProfile(payload);setForm(normalized);setBaseline(normalized);setSuccess(true);}
    }
    catch (err) { if (err instanceof AuthError) setErrors(err.fields); setMessage(err instanceof Error ? err.message : 'Chưa thể lưu hồ sơ.'); }
    finally { lock.current = false; setBusy(false); }
  };
  return <ProfilePage title="Chỉnh sửa hồ sơ" footer={<PrimaryButton style={{ height: 'auto', minHeight: 54, paddingVertical: 14 }} title="Lưu thay đổi" disabled={!dirty || busy || picking} loading={busy} /* «Lưu thay đổi» · khóa khi !dirty || busy || picking · xét lock.current || picking || !dirty · có thể gọi POST /api/auth/profile/phone/send-otp, PUT /api/auth/profile · cập nhật qua setErrors, setMessage, setSuccess. E03762 → H03909. Đích có thể có A00260, A00023. */ onPress={() => { void save(); }} />}>
    <View style={{ flexDirection: 'row', gap: 20, alignItems: 'center' }}><UserAvatar name={form.fullName} uri={form.avatar} /><View style={{ flex: 1, gap: 4 }}><AnimatedPressable disabled={busy || picking} accessibilityLabel="Đổi ảnh đại diện" style={{ minHeight: 44, justifyContent: 'center' }} /* khóa khi busy || picking · xét picking || busy · cập nhật qua setPicking, setMessage, setErrors. E03763 → H03908. */ onPress={() => { void pickAvatar(); }}>{picking ? <ActivityIndicator color={c.primary} /> : <Text style={{ color: c.primary, fontWeight: '700', fontSize: 15 }}>Đổi ảnh đại diện</Text>}</AnimatedPressable>{!!form.avatar && <AnimatedPressable disabled={busy || picking} /* khóa khi busy || picking · hiển thị phụ thuộc !!form.avatar · cập nhật qua setForm, setErrors, setMessage. E03764 → H03907. */ onPress={() => update('avatar', '')} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={p.hint}>Xóa ảnh</Text></AnimatedPressable>}</View></View>
    <Text style={p.hint}>Chọn JPG, PNG hoặc WebP tối đa 2,5 MB. Ảnh được cập nhật khi bạn lưu thay đổi.</Text><InlineError message={errors.avatar} /><InlineError message={message} />{success && <Text accessibilityRole="status" style={p.message}>Đã lưu thay đổi hồ sơ.</Text>}
    <AuthInput label="Họ và tên" icon="user" value={form.fullName} /* «Họ và tên» · cập nhật qua setForm, setErrors, setMessage. E03765 → H03907. */ onChangeText={value => update('fullName', value)} error={errors.fullName} maxLength={100} editable={!busy} autoComplete="name" />
    <AuthInput label="Email" icon="mail" value={user.email} editable={false} hint="Email đăng nhập không thể thay đổi tại đây." />
    <AuthInput label="Số điện thoại" icon="phone" value={form.phoneNumber} /* «Số điện thoại» · cập nhật qua setForm, setErrors, setMessage. E03766 → H03907. */ onChangeText={value => update('phoneNumber', value)} error={errors.phoneNumber} maxLength={20} editable={!busy} keyboardType="phone-pad" autoComplete="tel" hint={user.googleAccount?'Thêm hoặc đổi số điện thoại cần xác minh OTP qua SMS.':undefined} />
    <AuthInput label="Trường học / nơi làm việc" optionalLabel="Không bắt buộc" icon="briefcase" value={form.organization} /* «Trường học / nơi làm việc» · cập nhật qua setForm, setErrors, setMessage. E03767 → H03907. */ onChangeText={value => update('organization', value)} error={errors.organization} maxLength={255} editable={!busy} />
    <AuthInput label="Khu vực ưu tiên" optionalLabel="Không bắt buộc" icon="map-pin" value={form.preferredArea} /* «Khu vực ưu tiên» · cập nhật qua setForm, setErrors, setMessage. E03768 → H03907. */ onChangeText={value => update('preferredArea', value)} error={errors.preferredArea} maxLength={255} editable={!busy} />
    {discard && <ConfirmDialog title="Bỏ thay đổi chưa lưu?" description="Bạn có thay đổi chưa được lưu. Quay lại sẽ bỏ các thay đổi này." confirmLabel="Bỏ thay đổi" /* «Bỏ thay đổi chưa lưu?» · hiển thị phụ thuộc discard · cập nhật qua setDiscard. E03769. Setter cục bộ, xem effect khi giá trị đổi. */ onCancel={() => setDiscard(null)} /* «Bỏ thay đổi chưa lưu?» · hiển thị phụ thuộc discard · cập nhật qua setDiscard. E03770. */ onConfirm={() => { const action = discard; setDiscard(null); action(); }} />}
    {phoneChallenge&&<PhoneOtpDialog challenge={phoneChallenge} /* hiển thị phụ thuộc phoneChallenge · cập nhật qua setPhoneChallenge. E03771. Setter cục bộ, xem effect khi giá trị đổi. */ onCancel={()=>setPhoneChallenge(null)} /* hiển thị phụ thuộc phoneChallenge · có thể gọi PUT /api/auth/profile · cập nhật qua setForm, setBaseline, setSuccess. E03772. Đích có thể có A00023. */ onVerified={async()=>{await updateProfile(phoneChallenge.payload);setForm(phoneChallenge.normalized);setBaseline(phoneChallenge.normalized);setSuccess(true);setPhoneChallenge(null);}}/>}
  </ProfilePage>;
}


