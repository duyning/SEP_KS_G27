/*
 * Module Nhà trọ, phòng và tìm kiếm · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý nhà trọ · đăng ký.
 * Phụ thuộc nội bộ gồm «auth.ts», «host.ts», «property-registration.ts», «registration-draft.ts», «registration-upload.ts».
 * Được tham chiếu từ «property-registration.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostAccount», «Eligibility», «usePropertyRegistration», «changed», «update», «clearIssue», «go».
 * use-property-registration.ts · F01086 · docs/modules/M05.md.
 */
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { tokenStore } from '@/services/auth';
import { hostRequest } from '@/services/host';
import { clearRegistrationDraft, readRegistrationDraft, writeRegistrationDraft } from '@/services/registration-draft';
import { checkRegistrationAsset, uploadRegistration } from '@/services/registration-upload';
import {
  DOCUMENTS, DOCUMENT_TYPES, STEPS, draftSnapshot, emptyFiles, registrationValues, restoreDraft, validateRegistration,
  type DocumentKey, type RegistrationAsset, type RegistrationErrors, type RegistrationFiles, type RegistrationValues,
} from '@/services/property-registration';

/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ · tài khoản. */
type HostAccount = { userId: number; fullName?: string; phoneNumber?: string };
/* Khai báo cấu trúc dữ liệu dùng cho nhà trọ, phòng và tìm kiếm. */
type Eligibility = { canRegister: boolean; reason: string; identityApplicationId?: number | null };

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!active || !raw», «draft.missing.length», «active».
 * Nhận «user: HostAccount» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [userId, fullName, phoneNumber]», «useEffect [attempt]».
 * Điểm gọi chính gồm «useState», «registrationValues», «useRef», «Boolean», «finally», «catch».
 * Các lời gọi cập nhật gồm «setValues», «setStep», «setMissing», «setReuse», «setDraftMessage», «setRestoring».
 * Xử lý lỗi qua «Error», «error».
 * H04789 được tham chiếu từ RegistrationForm.
 */
export function usePropertyRegistration(user: HostAccount) {
  const { userId, fullName, phoneNumber } = user;
  /* Trạng thái «values» được cập nhật qua «setValues» trong «usePropertyRegistration». K04772 · Nơi đặt lại gồm usePropertyRegistration, update. */
  const [values, setValues] = useState(() => registrationValues(user));
  /* Trạng thái «files» · các tệp được cập nhật qua «setFiles». K04773 · Nơi đặt lại gồm addPhotos, pickDocument, removePhoto. */
  const [files, setFiles] = useState(emptyFiles);
  /* Trạng thái «missing» được cập nhật qua «setMissing» trong «usePropertyRegistration». K04774 · Nơi đặt lại gồm usePropertyRegistration, clearIssue. */
  const [missing, setMissing] = useState<string[]>([]);
  /* Trạng thái «step» được cập nhật qua «setStep» trong «usePropertyRegistration». K04775 · Nơi đặt lại gồm usePropertyRegistration, go. */
  const [step, setStep] = useState(0), [editing, setEditing] = useState(false);
  /* Trạng thái «errors» được cập nhật qua «setErrors». K04777 · Nơi đặt lại gồm update, clearIssue, go. */
  const [errors, setErrors] = useState<RegistrationErrors>({}), [fileErrors, setFileErrors] = useState<RegistrationErrors>({});
  /* Trạng thái «message» được cập nhật qua «setMessage». K04779 · Nơi đặt lại gồm submit. */
  const [message, setMessage] = useState(''), [draftMessage, setDraftMessage] = useState('');
  /* Trạng thái «draftSaved» được cập nhật qua «setDraftSaved». K04781 · Nơi đặt lại gồm changed, saveDraft. */
  const [draftSaved, setDraftSaved] = useState(false);
  /* Trạng thái «restoring» được cập nhật qua «setRestoring» trong «usePropertyRegistration». K04782 · Nơi đặt lại gồm usePropertyRegistration. */
  const [restoring, setRestoring] = useState(true), [saving, setSaving] = useState(false), [dirty, setDirty] = useState(false);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K04785 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm submit. */
  const [busy, setBusy] = useState(false), [picking, setPicking] = useState<keyof RegistrationFiles | null>(null);
  /* Trạng thái «eligibility» được cập nhật qua «setEligibility» trong «usePropertyRegistration». K04787 · Nơi đặt lại gồm usePropertyRegistration, retryEligibility. */
  const [eligibility, setEligibility] = useState<Eligibility | null>(null);
  /* Trạng thái «eligibilityError» được cập nhật qua «setEligibilityError» trong «usePropertyRegistration». K04788 · Nơi đặt lại gồm usePropertyRegistration, retryEligibility. */
  const [eligibilityError, setEligibilityError] = useState(''), [attempt, setAttempt] = useState(0);
  /* Trạng thái «reuse» được cập nhật qua «setReuse» trong «usePropertyRegistration». K04790 · Nơi đặt lại gồm usePropertyRegistration, toggleReuse. */
  const [reuse, setReuse] = useState(true), [receipt, setReceipt] = useState<number | null>(null);
  /* Giữ «pending» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const pending = useRef<AbortController | null>(null);
  /* Giữ «lock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lock = useRef(false);
  /* Giữ «revision» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const revision = useRef(0);
  const canReuse = Boolean(eligibility?.identityApplicationId) && reuse && !files.idCard;

  /* Hiệu ứng liên quan đến «finally», «catch», «then» khi phụ thuộc thay đổi, gồm «userId», «fullName», «phoneNumber». Hàm trả về phụ trách dọn dẹp. K04795 · Có nhánh dọn tài nguyên qua pending.current?.abort. */
  useEffect(() => {
    let active = true;
    void readRegistrationDraft(userId).then(raw => {
      if (!active || !raw) return;
      const draft = restoreDraft(raw, registrationValues({ fullName, phoneNumber }));
      setValues(draft.values); setStep(draft.step); setMissing(draft.missing); setReuse(draft.reuse);
      setDraftMessage(draft.missing.length ? 'Đã khôi phục nháp. Một số tệp cần chọn lại.' : 'Đã khôi phục bản nháp.');
    }).catch(() => { if (active) setDraftMessage('Không đọc được bản nháp trên thiết bị.'); })
      .finally(() => { if (active) setRestoring(false); });
    return () => { active = false; pending.current?.abort(); };
  }, [userId, fullName, phoneNumber]);

  /* Hiệu ứng liên quan đến «tokenStore.get», «hostRequest», «setEligibility» khi phụ thuộc thay đổi, gồm «attempt». Hàm trả về phụ trách dọn dẹp. K04796 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const token = await tokenStore.get();
        const data = await hostRequest<Eligibility>('/host/property-registrations/eligibility', token || '', controller.signal);
        if (typeof data?.canRegister !== 'boolean') throw new Error('Chưa xác nhận được quyền đăng ký.');
        if (!controller.signal.aborted) setEligibility(data);
      } catch (error) {
        if (!controller.signal.aborted) setEligibilityError(error instanceof Error ? error.message : 'Không kiểm tra được quyền đăng ký.');
      }
    })();
    return () => controller.abort();
  }, [attempt]);

  /*
   * Xử lý «changed» trong phạm vi nhà trọ · đăng ký.
   * Các lời gọi cập nhật gồm «setDirty», «setDraftSaved».
   * Điểm gọi trong mã gồm «update», «clearIssue», «makeCover».
   * H04790 được tham chiếu từ update, clearIssue.
   */
  const changed = () => { revision.current++; setDirty(true); setDraftSaved(false); };
  /*
   * Điểm gọi chính gồm «changed».
   * Nhận «key: K», «value: RegistrationValues[K]» từ bên gọi.
   * Các lời gọi cập nhật gồm «setValues», «setErrors».
   */
  function update<K extends keyof RegistrationValues>(key: K, value: RegistrationValues[K]) {
    setValues(current => ({ ...current, [key]: value }));
    setErrors(current => ({ ...current, [key]: undefined }));
    changed();
  }
  /*
   * Điểm gọi chính gồm «current.filter», «changed».
   * Nhận «key: keyof RegistrationFiles» từ bên gọi.
   * Các lời gọi cập nhật gồm «setMissing», «setFileErrors», «setErrors».
   * Điểm gọi trong mã gồm «addPhotos», «pickDocument», «removePhoto».
   * H04792 được tham chiếu từ addPhotos, pickDocument.
   */
  function clearIssue(key: keyof RegistrationFiles) {
    setMissing(current => current.filter(item => item !== key));
    setFileErrors(current => ({ ...current, [key]: undefined }));
    setErrors(current => ({ ...current, [key]: undefined }));
    changed();
  }
  /*
   * Xử lý «go» trong phạm vi nhà trọ · đăng ký.
   * Nhận «next: number», «nextErrors: RegistrationErrors = {}» từ bên gọi.
   * Các lời gọi cập nhật gồm «setStep», «setErrors».
   * Điểm gọi trong mã gồm «invalid», «advance», «edit».
   * H04793 được tham chiếu từ invalid, advance.
   */
  function go(next: number, nextErrors: RegistrationErrors = {}) {
    setStep(next); setErrors(nextErrors);
  }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «step === 5 && index < 5».
   * Nhận «index: number», «nextErrors: RegistrationErrors» từ bên gọi.
   * Điểm gọi chính gồm «go».
   * Các lời gọi cập nhật gồm «setEditing».
   * Điểm gọi trong mã gồm «checkAll», «advance», «submit».
   * H04794 được tham chiếu từ checkAll, advance.
   */
  function invalid(index: number, nextErrors: RegistrationErrors) {
    if (step === 5 && index < 5) setEditing(true);
    go(index, nextErrors);
  }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «Object.keys(nextErrors).length».
   * Điểm gọi chính gồm «validateRegistration», «invalid».
   * Điểm gọi trong mã gồm «advance», «submit».
   * H04795 được tham chiếu từ advance, submit.
   */
  function checkAll() {
    for (let index = 0; index < STEPS.length; index++) {
      const nextErrors = validateRegistration(values, files, index, canReuse);
      if (Object.keys(nextErrors).length) { invalid(index, nextErrors); return false; }
    }
    return true;
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current», «!silent», «revision.current === savedRevision».
   * Nhận «resume = step», «silent = false» từ bên gọi.
   * Điểm gọi chính gồm «draftSnapshot», «writeRegistrationDraft».
   * Các lời gọi cập nhật gồm «setSaving», «setDraftSaved», «setDraftMessage», «setDirty».
   * Xử lý lỗi qua «catch».
   * Điểm gọi trong mã gồm «advance».
   * H04796 được tham chiếu từ advance.
   */
  async function saveDraft(resume = step, silent = false) {
    if (lock.current) return;
    lock.current = true; setSaving(true);
    const savedRevision = revision.current;
    try {
      const draft = draftSnapshot(values, files, resume, missing, reuse);
      await writeRegistrationDraft(userId, JSON.stringify(draft));
      if (!silent) {
        setDraftSaved(true);
        setDraftMessage('');
      }
      if (revision.current === savedRevision) setDirty(false);
    } catch {
      if (!silent) {
        setDraftSaved(false);
        setDraftMessage('Chưa lưu được bản nháp. Vui lòng thử lại.');
      }
    } finally { lock.current = false; setSaving(false); }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current || files.photos.length >= 10», «camera && Platform.OS !== 'web' && !(await ImagePicker.requestCameraPermissionsAsync()).granted», «camera».
   * Nhận «camera: boolean» từ bên gọi.
   * Điểm gọi chính gồm «ImagePicker.requestCameraPermissionsAsync», «ImagePicker.launchCameraAsync», «ImagePicker.launchImageLibraryAsync», «addPhotos».
   * Các lời gọi cập nhật gồm «setPicking», «setFileErrors».
   * Xử lý lỗi qua «Error», «error».
   */
  async function pickPhotos(camera: boolean) {
    if (lock.current || files.photos.length >= 10) return;
    lock.current = true; setPicking('photos');
    try {
      if (camera && Platform.OS !== 'web' && !(await ImagePicker.requestCameraPermissionsAsync()).granted)
        throw new Error('Cho phép dùng camera hoặc chọn ảnh từ thư viện.');
      const result = camera
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1, allowsMultipleSelection: true, selectionLimit: 10 - files.photos.length });
      if (result.canceled) return;
      await addPhotos(result.assets);
    } catch (error) {
      setFileErrors(current => ({ ...current, photos: error instanceof Error ? error.message : 'Không thể chọn ảnh. Vui lòng thử lại.' }));
    } finally { lock.current = false; setPicking(null); }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «item.status === 'fulfilled'», «valid.length», «failed?.status === 'rejected'».
   * Nhận «assets: RegistrationAsset[]» từ bên gọi.
   * Điểm gọi chính gồm «Promise.allSettled», «assets.map», «checkRegistrationAsset», «checked.flatMap», «checked.find», «slice».
   * Các lời gọi cập nhật gồm «setFiles», «setFileErrors».
   * Điểm gọi trong mã gồm «pickPhotos».
   * H04798 được tham chiếu từ pickPhotos.
   */
  async function addPhotos(assets: RegistrationAsset[]) {
    const checked = await Promise.allSettled(assets.map(asset => checkRegistrationAsset(asset, false)));
    const valid = checked.flatMap(item => item.status === 'fulfilled' ? [item.value] : []);
    const failed = checked.find(item => item.status === 'rejected');
    if (valid.length) {
      setFiles(current => ({ ...current, photos: [...new Map([...current.photos, ...valid].map(asset => [asset.uri, asset])).values()].slice(0, 10) }));
      clearIssue('photos');
    }
    if (failed?.status === 'rejected') setFileErrors(current => ({ ...current, photos: failed.reason?.message || 'Có ảnh không đọc được. Hãy chọn lại.' }));
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current», «result.canceled», «error instanceof Error».
   * Nhận «key: DocumentKey» từ bên gọi.
   * Điểm gọi chính gồm «DocumentPicker.getDocumentAsync», «checkRegistrationAsset», «clearIssue».
   * Các lời gọi cập nhật gồm «setPicking», «setFiles», «setFileErrors».
   * Xử lý lỗi qua «error».
   */
  async function pickDocument(key: DocumentKey) {
    if (lock.current) return;
    lock.current = true; setPicking(key);
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: DOCUMENT_TYPES, copyToCacheDirectory: true, base64: false });
      if (result.canceled) return;
      const asset = result.assets[0];
      const checked = await checkRegistrationAsset({ uri: asset.uri, fileName: asset.name, file: asset.file, mimeType: asset.mimeType, fileSize: asset.size }, true);
      setFiles(current => ({ ...current, [key]: checked }));
      clearIssue(key);
    } catch (error) {
      setFileErrors(current => ({ ...current, [key]: error instanceof Error ? error.message : 'Không đọc được tài liệu. Vui lòng thử lại.' }));
    } finally { lock.current = false; setPicking(null); }
  }

  /*
   * Điểm gọi chính gồm «current.photos.filter», «clearIssue».
   * Nhận «asset: RegistrationAsset» từ bên gọi.
   * Các lời gọi cập nhật gồm «setFiles».
   */
  function removePhoto(asset: RegistrationAsset) {
    setFiles(current => ({ ...current, photos: current.photos.filter(item => item.uri !== asset.uri) }));
    clearIssue('photos');
  }
  /*
   * Điểm gọi chính gồm «current.photos.filter», «changed».
   * Nhận «asset: RegistrationAsset» từ bên gọi.
   * Các lời gọi cập nhật gồm «setFiles».
   */
  function makeCover(asset: RegistrationAsset) {
    setFiles(current => ({ ...current, photos: [asset, ...current.photos.filter(item => item.uri !== asset.uri)] }));
    changed();
  }
  /*
   * Điểm gọi chính gồm «clearIssue».
   * Nhận «key: DocumentKey» từ bên gọi.
   * Các lời gọi cập nhật gồm «setFiles».
   */
  function removeDocument(key: DocumentKey) {
    setFiles(current => ({ ...current, [key]: null }));
    clearIssue(key);
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current», «step === 5», «Object.keys(nextErrors).length».
   * Điểm gọi chính gồm «checkAll», «validateRegistration», «invalid», «go», «saveDraft».
   * Các lời gọi cập nhật gồm «setEditing».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async function advance() {
    if (lock.current) return false;
    if (step === 5) return checkAll();
    const nextErrors = validateRegistration(values, files, step, canReuse);
    if (Object.keys(nextErrors).length) { invalid(step, nextErrors); return false; }
    const target = editing ? 5 : step + 1;
    setEditing(false); go(target);
    await saveDraft(target, true);
    return false;
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current || eligibility?.canRegister !== true || !checkAll()», «files[key]», «key === 'photos'».
   * Điểm gọi chính gồm «checkAll», «controller.abort», «DOCUMENTS.map», «checkRegistrationAsset», «invalid», «tokenStore.get».
   * Các lời gọi cập nhật gồm «setBusy», «setMessage», «setTimeout», «setReceipt», «setDirty», «setFiles».
   * Xử lý lỗi qua «error», «Error», «catch».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async function submit(): Promise<number | null> {
    if (lock.current || eligibility?.canRegister !== true || !checkAll()) return null;
    lock.current = true; setBusy(true); setMessage('');
    const controller = new AbortController();
    pending.current = controller;
    let sending = false;
    const timer = setTimeout(() => controller.abort(), 90000);
    try {
      for (const [key, assets] of [...DOCUMENTS.map(([key]) => [key, files[key] ? [files[key]!] : []] as const), ['photos', files.photos] as const]) {
        try { for (const asset of assets) await checkRegistrationAsset(asset, key !== 'photos'); }
        catch (error) {
          invalid(key === 'photos' ? 3 : 4, { [key]: error instanceof Error ? error.message : 'Chọn lại tệp.' });
          return null;
        }
      }
      const token = await tokenStore.get();
      if (controller.signal.aborted) return null;
      if (!token) throw new Error('Phiên đăng nhập đã hết hạn.');
      sending = true;
      const id = await uploadRegistration(values, files, token, controller.signal);
      if (controller.signal.aborted) return null;
      setReceipt(id); setDirty(false); setFiles(emptyFiles);
      try { await clearRegistrationDraft(userId); } catch { /* The server has already accepted the registration. */ }
      return id;
    } catch (error) {
      if (controller.signal.aborted && sending) {
        setMessage('Máy chủ chưa xác nhận kết quả. Bạn có thể kiểm tra Nhà trọ của tôi hoặc thử gửi lại.');
      } else if (error instanceof TypeError || (error instanceof Error && /network request failed|failed to fetch/i.test(error.message))) {
        setMessage('Không kết nối được máy chủ. Kiểm tra kết nối rồi thử gửi lại.');
      } else setMessage(error instanceof Error ? error.message : 'Chưa gửi được hồ sơ. Vui lòng thử lại.');
      return null;
    } finally { clearTimeout(timer); pending.current = null; lock.current = false; setBusy(false); }
  }

  return {
    values, files, missing, step, editing, errors, fileErrors, message, draftMessage, draftSaved, restoring, saving, dirty, busy,
    picking, eligibility, eligibilityError, canReuse, reuse, receipt, update, saveDraft, pickPhotos, pickDocument,
    makeCover, removePhoto, removeDocument, advance, submit,
    /*
     * Xử lý «dismissDraftMessage» trong phạm vi tin nhắn.
     * Các lời gọi cập nhật gồm «setDraftMessage».
     */
    dismissDraftMessage() { setDraftMessage(''); },
    /*
     * Xử lý «retryEligibility» trong phạm vi nhà trọ · đăng ký.
     * Các lời gọi cập nhật gồm «setEligibility», «setEligibilityError», «setAttempt».
     */
    retryEligibility() { setEligibility(null); setEligibilityError(''); setAttempt(current => current + 1); },
    /*
     * Điểm gọi chính gồm «clearIssue».
     * Các lời gọi cập nhật gồm «setReuse».
     */
    toggleReuse() { setReuse(!reuse); clearIssue('idCard'); },
    /*
     * Điểm gọi chính gồm «go».
     * Nhận «index: number» từ bên gọi.
     * Các lời gọi cập nhật gồm «setEditing».
     */
    edit(index: number) { setEditing(true); go(index); },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «editing».
     * Điểm gọi chính gồm «go».
     * Các lời gọi cập nhật gồm «setEditing».
     */
    back() { setEditing(false); go(editing ? 5 : Math.max(0, step - 1)); },
  };
}
