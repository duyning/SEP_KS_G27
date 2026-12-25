/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Màn hình hoặc route cho chủ trọ · đăng ký mới.
 * Phụ thuộc nội bộ gồm «HostAccountApplicationForm.jsx», «HostIdentityImage.jsx», «HostOnboardingSidebar.jsx», «HostOnboardingStatus.jsx», «HostPhoneVerificationModal.jsx», «PortalUI.jsx», «DetailPrototypeShell.jsx».
 * Được tham chiếu từ «App.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «hasValidImageSignature», «readDataUrl», «verifyDecodableImage», «HostOnboardingPage», «choose», «removeIdentity», «validateStep1».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostOnboardingPage.jsx · F00466 · docs/modules/M04.md. Mở qua /become-host. USER, ROOM_HOST, STAFF, ADMIN. Các thao tác có thể đi qua A00134, A00138.
 */
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Clock3,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { roleLabels } from '../routing/screens.js';
import { onboardingApi } from '../services/host-onboarding.js';
import { BRAND } from '../config/brand.js';
import HostAccountApplicationForm from '../components/HostAccountApplicationForm.jsx';
import HostIdentityImage from '../components/HostIdentityImage.jsx';
import HostPhoneVerificationModal from '../components/HostPhoneVerificationModal.jsx';
import HostOnboardingSidebar from '../components/HostOnboardingSidebar.jsx';
import { MotionButton } from '../components/motion/MotionUI.jsx';
import { StateView } from '../components/PortalUI.jsx';
import DetailPrototypeShell from '../components/detail/DetailPrototypeShell.jsx';
import HostOnboardingStatus from '../components/HostOnboardingStatus.jsx';
import PublicFooter from '../components/layout/PublicFooter.jsx';
import { RegistrationForm } from './host/HostPropertyCreatePage.jsx';
import { Editor } from './host/HostPropertyEditForm.jsx';
import '../styles/home-prototype.css';
import '../styles/home-prototype-integration.css';
import '../styles/host-onboarding.css';

const WIZARD_STEPS = [
  {
    key: 'account',
    title: 'Tài khoản & CCCD',
    description: 'Kiểm tra thông tin tài khoản và giấy tờ xác minh'
  },
  {
    key: 'property',
    title: 'Thông tin nhà trọ',
    description: 'Khai báo thông tin nhà trọ đầu tiên'
  },
  {
    key: 'review',
    title: 'Nhân viên thẩm định',
    description: 'Theo dõi kết quả xét duyệt sau khi nộp hồ sơ'
  }
];

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_PIXELS = 20_000_000;

/*
 * Điểm gọi chính gồm «arrayBuffer», «file.slice».
 * Nhận «file» · tệp từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * Điểm gọi trong mã gồm «choose».
 */
/**
 * Inspects file magic bytes to verify genuine JPEG/PNG content rather than trusting extension alone.
 */
async function hasValidImageSignature(file) {
  const header = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const isJpeg = header.length >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  const isPng =
    header.length >= 8 &&
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47 &&
    header[4] === 0x0d &&
    header[5] === 0x0a &&
    header[6] === 0x1a &&
    header[7] === 0x0a;
  return isJpeg || isPng;
}

/*
 * Đọc hoặc tra cứu «readDataUrl» trong phạm vi chủ trọ · đăng ký mới.
 * Nhận «file» · tệp từ bên gọi.
 * Điểm gọi trong mã gồm «choose».
 * H02027 được tham chiếu từ choose.
 */
function readDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh. Vui lòng thử chọn lại.'));
    reader.readAsDataURL(file);
  });
}

/*
 * Kiểm tra điều kiện «verifyDecodableImage» trong phạm vi chủ trọ · đăng ký mới.
 * Nhận «dataUrl» từ bên gọi.
 * Điểm gọi trong mã gồm «choose».
 * H02028 được tham chiếu từ choose.
 */
function verifyDecodableImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (!img.naturalWidth || !img.naturalHeight) {
        reject(new Error('Tệp ảnh không hợp lệ hoặc bị hỏng.'));
        return;
      }
      if (img.naturalWidth * img.naturalHeight > MAX_IMAGE_PIXELS) {
        reject(new Error('Độ phân giải ảnh vượt quá 20 megapixel. Vui lòng chọn ảnh nhẹ hơn.'));
        return;
      }
      resolve();
    };
    img.onerror = () => reject(new Error('Tệp ảnh bị hỏng hoặc không đúng định dạng JPG/PNG.'));
    img.src = dataUrl;
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «user?.userId», «draftNoteKey», «!draftNoteKey».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [draftNoteKey, values.introduction]», «useEffect [user.userId, revision, preview]».
 * Điểm gọi chính gồm «useAuth», «useSearchParams», «params.get», «useState», «sessionStorage.getItem», «useRef».
 * Các lời gọi cập nhật gồm «setState».
 * Xử lý lỗi qua «catch».
 * Trả về cây giao diện cho React render.
 */
export default function HostOnboardingPage() {
  const { user, refreshUser } = useAuth();
  const [params] = useSearchParams();
  const preview = import.meta.env.DEV && params.get('formPreview') === '1';

  const draftNoteKey = user?.userId ? `nesthub:onboarding-note:${user.userId}` : null;

  /* Trạng thái «state» được cập nhật qua «setState» trong «HostOnboardingPage». K02308 · Nơi đặt lại gồm received, refresh. */
  const [state, setState] = useState({ loading: true, account: null, registration: null, error: '' });
  /* Trạng thái «revision» được cập nhật qua «setRevision». K02309 · Nơi đặt lại gồm received. */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «stage» được cập nhật qua «setStage». K02310 · Nơi đặt lại gồm next, handleStepperClick. */
  const [stage, setStage] = useState(0);
  /* Trạng thái «started» được cập nhật qua «setStarted». K02311 · Nơi đặt lại gồm next, handleStepperClick. */
  const [started, setStarted] = useState(false);
  /* Trạng thái «values» được cập nhật qua «setValues». */
  const [values, setValues] = useState(() => {
    let savedIntro = '';
    try {
      if (draftNoteKey) savedIntro = sessionStorage.getItem(draftNoteKey) || '';
    } catch {
      savedIntro = '';
    }
    return { introduction: savedIntro, agreementAccepted: false };
  });

  // CCCD images stay strictly in memory (never written to localStorage).
  /* Trạng thái «images» được cập nhật qua «setImages». K02313 · Nơi đặt lại gồm choose, removeIdentity, received. */
  const [images, setImages] = useState({ front: '', back: '' });
  /* Trạng thái «identityMeta» được cập nhật qua «setIdentityMeta». K02314 · Nơi đặt lại gồm choose, removeIdentity, received. */
  const [identityMeta, setIdentityMeta] = useState({ front: null, back: null });
  /* Trạng thái «sideStatus» được cập nhật qua «setSideStatus». K02315 · Nơi đặt lại gồm choose, removeIdentity, received. */
  const [sideStatus, setSideStatus] = useState({ front: 'empty', back: 'empty' });
  /* Trạng thái «errors» được cập nhật qua «setErrors». K02316 · Nơi đặt lại gồm choose, removeIdentity, validateStep1. */
  const [errors, setErrors] = useState({});
  /* Trạng thái «stepAlert» được cập nhật qua «setStepAlert». K02317 · Nơi đặt lại gồm choose, validateStep1. */
  const [stepAlert, setStepAlert] = useState('');
  /* Trạng thái «reading» được cập nhật qua «setReading». K02318 · Nơi đặt lại gồm choose. */
  const [reading, setReading] = useState(0);
  /* Trạng thái «phoneOpen» được cập nhật qua «setPhoneOpen». */
  const [phoneOpen, setPhoneOpen] = useState(false);
  /* Trạng thái «editor» được cập nhật qua «setEditor». K02320 · Nơi đặt lại gồm received, edit. */
  const [editor, setEditor] = useState(null);
  /* Trạng thái «editing» được cập nhật qua «setEditing». K02321 · Nơi đặt lại gồm received, edit. */
  const [editing, setEditing] = useState(false);
  /* Trạng thái «refreshing» được cập nhật qua «setRefreshing». K02322 · Ban đầu false. true là đang làm mới, false là đã ra khỏi lượt làm mới. Nơi đặt lại gồm refresh. */
  const [refreshing, setRefreshing] = useState(false);

  /* Giữ «mounted» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const mounted = useRef(true);
  /* Giữ «reads» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const reads = useRef({ front: 0, back: 0 });

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // Persist non-sensitive optional note in sessionStorage only (never CCCD images).
  /* Hiệu ứng liên quan đến «sessionStorage.setItem», «sessionStorage.removeItem» khi phụ thuộc thay đổi, gồm «draftNoteKey», «values.introduction». */
  useEffect(() => {
    if (!draftNoteKey) return;
    try {
      if (values.introduction) sessionStorage.setItem(draftNoteKey, values.introduction);
      else sessionStorage.removeItem(draftNoteKey);
    } catch {
      /* Ignore restricted storage */
    }
  }, [draftNoteKey, values.introduction]);

  /* Hiệu ứng liên quan đến «setState», «catch», «then» khi phụ thuộc thay đổi, gồm «user.userId», «revision», «preview». Hàm trả về phụ trách dọn dẹp. K02327 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (preview) {
      setState({ loading: false, account: null, registration: null, error: '' });
      return;
    }
    const controller = new AbortController();
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    onboardingApi
      .current(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ loading: false, ...data, error: '' });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setState((prev) => ({ ...prev, loading: false, error: error.message }));
      });
    return () => controller.abort();
  }, [user.userId, revision, preview]);

  const account = state.account;
  const registration = state.registration;
  const missingContact =
    !user.fullName?.trim() || !/^(0|\+84)[35789]\d{8}$/.test(user.phoneNumber || '');

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!file», «side === 'back'», «!['image/jpeg', 'image/png'].includes(file.type)».
   * Nhận «file» · tệp, «side = 'front'» từ bên gọi.
   * Điểm gọi chính gồm «includes», «hasValidImageSignature», «readDataUrl», «verifyDecodableImage».
   * Các lời gọi cập nhật gồm «setSideStatus», «setErrors», «setReading», «setStepAlert», «setImages», «setIdentityMeta».
   * Xử lý lỗi qua «Error», «err».
   * H02030 nhận thao tác từ E02518.
   */
  async function choose(file, side = 'front') {
    if (!file) return;
    const key = side === 'back' ? 'identityBackImage' : 'identityImage';
    const sequence = ++reads.current[side];

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setSideStatus((p) => ({ ...p, [side]: 'invalid' }));
      setErrors((p) => ({ ...p, [key]: 'Định dạng không hợp lệ. Chỉ chấp nhận ảnh JPG hoặc PNG.' }));
      return;
    }
    if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
      setSideStatus((p) => ({ ...p, [side]: 'invalid' }));
      setErrors((p) => ({ ...p, [key]: 'Dung lượng ảnh không hợp lệ. Vui lòng chọn ảnh tối đa 5 MB.' }));
      return;
    }

    setReading((n) => n + 1);
    setSideStatus((p) => ({ ...p, [side]: 'uploading' }));
    setErrors((p) => ({ ...p, [key]: undefined }));
    setStepAlert('');

    try {
      const validSignature = await hasValidImageSignature(file);
      if (!validSignature) {
        throw new Error('Nội dung tệp không phải ảnh JPG/PNG hợp lệ. Vui lòng chọn ảnh khác.');
      }
      const dataUrl = await readDataUrl(file);
      await verifyDecodableImage(dataUrl);

      if (mounted.current && reads.current[side] === sequence) {
        setImages((p) => ({ ...p, [side]: dataUrl }));
        setIdentityMeta((p) => ({ ...p, [side]: { name: file.name, size: file.size } }));
        setSideStatus((p) => ({ ...p, [side]: 'success' }));
        setErrors((p) => ({ ...p, [key]: undefined }));
      }
    } catch (err) {
      if (mounted.current && reads.current[side] === sequence) {
        setSideStatus((p) => ({ ...p, [side]: 'failed' }));
        setErrors((p) => ({ ...p, [key]: err.message || 'Không đọc được ảnh. Vui lòng chọn lại.' }));
      }
    } finally {
      if (mounted.current) setReading((n) => Math.max(0, n - 1));
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «side === 'back'».
   * Nhận «side» từ bên gọi.
   * Các lời gọi cập nhật gồm «setImages», «setIdentityMeta», «setSideStatus», «setErrors».
   * H02031 nhận thao tác từ E02519.
   */
  function removeIdentity(side) {
    reads.current[side] += 1;
    setImages((p) => ({ ...p, [side]: '' }));
    setIdentityMeta((p) => ({ ...p, [side]: null }));
    setSideStatus((p) => ({ ...p, [side]: 'empty' }));
    setErrors((p) => ({ ...p, [side === 'back' ? 'identityBackImage' : 'identityImage']: undefined }));
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!frontReady», «!backReady», «(values.introduction || '').length > 1000».
   * Điểm gọi chính gồm «Boolean», «requestAnimationFrame», «focus», «document.getElementById».
   * Các lời gọi cập nhật gồm «setErrors», «setStepAlert».
   * Điểm gọi trong mã gồm «next», «handleStepperClick».
   * H02032 được tham chiếu từ next, handleStepperClick.
   */
  function validateStep1() {
    const nextErrors = {};
    const frontReady = Boolean(images.front || account?.hasIdentityImage);
    const backReady = Boolean(images.back || account?.hasIdentityBackImage);

    if (!frontReady) nextErrors.identityImage = 'Vui lòng cung cấp ảnh mặt trước CCCD.';
    if (!backReady) nextErrors.identityBackImage = 'Vui lòng cung cấp ảnh mặt sau CCCD.';
    if ((values.introduction || '').length > 1000) {
      nextErrors.introduction = 'Ghi chú không được vượt quá 1.000 ký tự.';
    }
    if (!values.agreementAccepted) {
      nextErrors.agreementAccepted = `Vui lòng đồng ý với Quy chế hoạt động đối tác ${BRAND.name} để tiếp tục.`;
    }

    setErrors((prev) => ({ ...prev, ...nextErrors }));

    if (Object.keys(nextErrors).length > 0) {
      setStepAlert('Vui lòng hoàn thiện các thông tin bắt buộc được đánh dấu bên dưới trước khi tiếp tục.');
      const firstKey = Object.keys(nextErrors)[0];
      const focusId =
        firstKey === 'identityImage'
          ? 'btnChooseIdentity'
          : firstKey === 'identityBackImage'
            ? 'btnChooseIdentityBack'
            : firstKey === 'agreementAccepted'
              ? 'agreementCheck'
              : firstKey;
      requestAnimationFrame(() => document.getElementById(focusId)?.focus());
      return false;
    }

    if (missingContact) {
      setStepAlert('Vui lòng cập nhật đầy đủ họ tên và số điện thoại hợp lệ trước khi tiếp tục.');
      return false;
    }

    setStepAlert('');
    return true;
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «reading > 0», «!validateStep1()».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «validateStep1», «window.scrollTo».
   * Các lời gọi cập nhật gồm «setStarted», «setStage».
   * H02033 nhận thao tác từ E02516.
   */
  function next(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (reading > 0) return;
    if (!validateStep1()) return;
    setStarted(true);
    setStage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «preview».
   * Nhận «data», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «onboardingApi.submit».
   * Xử lý lỗi qua «Error».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async function submit(data, signal) {
    if (preview) throw new Error('Bản xem trước không gửi hồ sơ thật.');
    return onboardingApi.submit(
      {
        ...values,
        identityImage: images.front || null,
        identityBackImage: images.back || null,
        version: account?.version ?? null
      },
      data,
      signal
    );
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «draftNoteKey».
   * Nhận «record» từ bên gọi.
   * Điểm gọi chính gồm «sessionStorage.removeItem», «window.scrollTo».
   * Các lời gọi cập nhật gồm «setImages», «setIdentityMeta», «setSideStatus», «setEditor», «setEditing», «setState».
   * Xử lý lỗi qua «catch».
   * H02035 nhận thao tác từ E02513, E02522.
   */
  function received(record) {
    setImages({ front: '', back: '' });
    setIdentityMeta({ front: null, back: null });
    setSideStatus({ front: 'empty', back: 'empty' });
    setEditor(null);
    setEditing(false);
    try {
      if (draftNoteKey) sessionStorage.removeItem(draftNoteKey);
    } catch {
      /* Ignore */
    }
    setState((p) => ({ ...p, registration: record }));
    setRevision((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «refreshing».
   * Điểm gọi chính gồm «refreshUser», «onboardingApi.current».
   * Các lời gọi cập nhật gồm «setRefreshing», «setErrors», «setState».
   * Xử lý lỗi qua «error».
   * H02036 nhận thao tác từ E02514.
   */
  async function refresh() {
    if (refreshing) return;
    setRefreshing(true);
    setErrors({});
    try {
      await refreshUser();
      const data = await onboardingApi.current();
      setState({ loading: false, ...data, error: '' });
    } catch (error) {
      setErrors({ load: error.message });
    } finally {
      setRefreshing(false);
    }
  }

  /*
   * Điểm gọi chính gồm «onboardingApi.propertyEdit».
   * Các lời gọi cập nhật gồm «setEditing», «setErrors», «setEditor».
   * Xử lý lỗi qua «error».
   * H02037 nhận thao tác từ E02515.
   */
  async function edit() {
    setEditing(true);
    setErrors({});
    try {
      setEditor(await onboardingApi.propertyEdit(registration.registrationId));
    } catch (error) {
      setErrors({ load: error.message });
    } finally {
      setEditing(false);
    }
  }

  const identityPreview = (
    <div className="host-identity-pair">
      {['front', 'back'].map((side) => (
        <section key={side}>
          <strong>{side === 'front' ? 'Mặt trước CCCD' : 'Mặt sau CCCD'}</strong>
          {images[side] ? (
            <img
              className="host-identity-image"
              src={images[side]}
              alt={side === 'front' ? 'Mặt trước CCCD đã chọn' : 'Mặt sau CCCD đã chọn'}
            />
          ) : (
            account && <HostIdentityImage id={account.id} present side={side} />
          )}
        </section>
      ))}
    </div>
  );

  const host = user.role === 'ROOM_HOST';
  const activeWizardStage = registration ? 2 : stage;
  const hasStep1Error = Boolean(
    errors.identityImage ||
      errors.identityBackImage ||
      errors.introduction ||
      errors.agreementAccepted ||
      stepAlert
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «registration», «index < 2», «registration.status === 'APPROVED'».
   * Nhận «index» từ bên gọi.
   * Điểm gọi trong mã gồm «HostOnboardingPage».
   * H02038 được tham chiếu từ HostOnboardingPage.
   */
  function getStepStatus(index) {
    if (registration) {
      if (index < 2) return 'completed';
      if (registration.status === 'APPROVED') return 'completed';
      if (registration.status === 'PENDING') return 'reviewing';
      return 'error';
    }
    if (index < stage) return 'completed';
    if (index === stage) {
      if (index === 0 && hasStep1Error) return 'error';
      return 'current';
    }
    return 'upcoming';
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «registration», «index === 0 && stage === 1», «index === 1 && stage === 0».
   * Nhận «index» từ bên gọi.
   * Điểm gọi chính gồm «window.scrollTo», «validateStep1».
   * Các lời gọi cập nhật gồm «setStage», «setStarted».
   * H02039 nhận thao tác từ E02507.
   */
  function handleStepperClick(index) {
    if (registration) return;
    if (index === 0 && stage === 1) {
      setStage(0);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (index === 1 && stage === 0) {
      if (validateStep1()) {
        setStarted(true);
        setStage(1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }

  const showStepper = !state.loading && !state.error && ['USER'].includes(user.role) && !host && !editor;
  const showSidebarLayout = !state.loading && !state.error && !host && !editor && (!registration ? stage === 0 : true);

  return (
    <DetailPrototypeShell className="prototype-become-host host-onboarding" footer={<PublicFooter />}>
      <main className="onboarding-main">
        {/* Compact Hero Header */}
        <header className="hob-hero">
          <div className="hob-hero-copy">
            <span className="hob-hero-badge">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>Đối tác {BRAND.name}</span>
            </span>
            <h1>Đăng ký chủ trọ &amp; nhà trọ</h1>
            <p>
              Hoàn thiện thông tin tài khoản và nhà trọ đầu tiên trong một hồ sơ. Nhân viên sẽ thẩm định và phê duyệt sau khi bạn gửi đăng ký.
            </p>
          </div>
          {showStepper && (
            <div className="hob-hero-meta" aria-label={`Đang ở bước ${activeWizardStage + 1} trên 3`}>
              <span className="hob-hero-step-pill">
                <Clock3 size={14} aria-hidden="true" />
                <span>Bước {activeWizardStage + 1} / 3</span>
              </span>
            </div>
          )}
        </header>

        {preview && (
          <p className="registration-info" role="note">
            Bản xem trước giao diện · Không gửi SMS hoặc hồ sơ thật.
          </p>
        )}

        {/* Horizontal 3-Step Registration Stepper */}
        {showStepper && (
          <nav aria-label="Tiến trình đăng ký chủ trọ">
            <ol className="onboarding-steps">
              {WIZARD_STEPS.map((item, index) => {
                const status = getStepStatus(index);
                const clickable = !registration && ((index === 0 && stage === 1) || (index === 1 && stage === 0));
                const isCurrent = status === 'current' || status === 'reviewing' || (index === activeWizardStage && status === 'error');

                return (
                  <li
                    key={item.key}
                    className={`hob-step is-${status}`}
                    aria-current={isCurrent ? 'step' : undefined}
                  >
                    <button
                      type="button"
                      className="hob-step-trigger"
                      disabled={!clickable}
                      /* khóa khi !clickable · hiển thị phụ thuộc showStepper · xét registration · cập nhật qua setStage, setStarted. E02507 → H02039. */ onClick={() => handleStepperClick(index)}
                    >
                      <span className="hob-step-indicator" aria-hidden="true">
                        {status === 'completed' ? (
                          <Check size={16} strokeWidth={2.6} />
                        ) : status === 'error' ? (
                          <AlertCircle size={16} />
                        ) : status === 'reviewing' ? (
                          <Clock3 size={16} />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <span className="hob-step-meta">
                        <span className="hob-step-eyebrow">Bước {index + 1}</span>
                        <strong>{item.title}</strong>
                        <small>{item.description}</small>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

        {/* Main Content States */}
        {state.loading ? (
          <StateView kind="loading" />
        ) : state.error ? (
          <StateView kind="error" message={state.error}>
            <MotionButton className="p-button" /* «Thử lại» · hiển thị phụ thuộc nhánh của state.error · cập nhật qua setRevision. E02508. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRevision((n) => n + 1)}>
              Thử lại
            </MotionButton>
          </StateView>
        ) : !['USER', 'ROOM_HOST'].includes(user.role) ? (
          <section className="onboarding-status">
            <ShieldCheck size={32} aria-hidden="true" />
            <h2>Tài khoản nội bộ hệ thống</h2>
            <p>Tài khoản này không cần thực hiện quy trình đăng ký quyền Chủ trọ.</p>
            <Link className="hob-btn hob-btn-primary" /* «Về trang chủ» · Đích «/» · hiển thị phụ thuộc nhánh của !['USER', 'ROOM_HOST'].includes(user.role). E02509. */ to="/">
              Về trang chủ
            </Link>
          </section>
        ) : host ? (
          <section className="onboarding-status">
            <span className="hob-status-circle" aria-hidden="true">
              <Check size={26} />
            </span>
            <h2>Bạn đã có quyền Chủ trọ trên {BRAND.name}</h2>
            <p>Bạn có thể quản lý nhà trọ hiện tại hoặc đăng ký thêm cơ sở nhà trọ mới trực tiếp trong Host Portal.</p>
            <div className="hob-status-actions">
              <Link className="hob-btn hob-btn-primary" /* Đích «/host/property/new» · hiển thị phụ thuộc nhánh của host. E02510. */ to="/host/property/new">
                <span>Đăng ký nhà trọ mới</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link className="hob-btn hob-btn-secondary" /* «Nhà trọ của tôi» · Đích «/host/property» · hiển thị phụ thuộc nhánh của host. E02511. */ to="/host/property">
                Nhà trọ của tôi
              </Link>
            </div>
          </section>
        ) : editor ? (
          <div className="hob-editor-wrap">
            <MotionButton type="button" className="hob-btn hob-btn-secondary" /* hiển thị phụ thuộc nhánh của editor · cập nhật qua setEditor. E02512. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setEditor(null)}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Quay lại trạng thái hồ sơ</span>
            </MotionButton>
            <Editor snapshot={editor} api={onboardingApi} onboarding /* hiển thị phụ thuộc nhánh của editor · xét draftNoteKey · cập nhật qua setImages, setIdentityMeta, setSideStatus. E02513 → H02035. */ onDone={received} />
          </div>
        ) : (
          <div className={`hob-layout${showSidebarLayout ? ' has-sidebar' : ' is-full'}`}>
            <div className="hob-main-col">
              {registration ? (
                <HostOnboardingStatus
                  registration={registration}
                  refreshing={refreshing}
                  editing={editing}
                  error={errors.load}
                  /* hiển thị phụ thuộc nhánh của registration · xét refreshing · có thể gọi GET /api/host-onboarding/current · cập nhật qua setRefreshing, setErrors, setState. E02514 → H02036. Đích có thể có A00134. */ onRefresh={refresh}
                  /* hiển thị phụ thuộc nhánh của registration · có thể gọi GET /api/host-onboarding/{}/edit · cập nhật qua setEditing, setErrors, setEditor. E02515 → H02037. Đích có thể có A00138. */ onEdit={edit}
                />
              ) : (
                <>
                  <div
                    hidden={stage !== 0}
                    /* hiển thị phụ thuộc nhánh của registration · xét reading > 0 · cập nhật qua setStarted, setStage. E02516 → H02033. */ onSubmit={next}
                    /* hiển thị phụ thuộc nhánh của registration · cập nhật qua setValues, setErrors, setStepAlert. E02517. */ onChange={(event) => {
                      if (event.target.name === 'introduction') {
                        const val = event.target.value;
                        setValues((p) => ({ ...p, introduction: val }));
                        setErrors((p) => ({
                          ...p,
                          introduction: val.length > 1000 ? 'Ghi chú không được vượt quá 1.000 ký tự.' : undefined
                        }));
                      }
                      if (event.target.name === 'agreementAccepted') {
                        const checked = event.target.checked;
                        setValues((p) => ({ ...p, agreementAccepted: checked }));
                        if (checked) {
                          setErrors((p) => ({ ...p, agreementAccepted: undefined }));
                          setStepAlert('');
                        }
                      }
                    }}
                  >
                    <HostAccountApplicationForm
                      user={user}
                      application={account}
                      values={values}
                      errors={errors}
                      alert={stepAlert}
                      missingContact={missingContact}
                      roleLabel={roleLabels[user.role]}
                      busy={reading > 0}
                      identityImage={images.front}
                      identityBackImage={images.back}
                      identityMeta={identityMeta}
                      sideStatus={sideStatus}
                      preview={preview}
                      /* «Thông tin tài khoản & CCCD» · hiển thị phụ thuộc nhánh của registration · xét !file · cập nhật qua setSideStatus, setErrors, setReading. E02518 → H02030. */ onIdentityFile={choose}
                      /* «Thông tin tài khoản & CCCD» · hiển thị phụ thuộc nhánh của registration · xét side === 'back' · cập nhật qua setImages, setIdentityMeta, setSideStatus. E02519 → H02031. */ onRemoveIdentity={removeIdentity}
                      /* «Thông tin tài khoản & CCCD» · hiển thị phụ thuộc nhánh của registration · cập nhật qua setPhoneOpen. E02520. Setter cục bộ, xem effect khi giá trị đổi. */ onVerifyPhone={() => setPhoneOpen(true)}
                      /* «Thông tin tài khoản & CCCD» · hiển thị phụ thuộc nhánh của registration · cập nhật qua setValues, setErrors, setStepAlert. E02521. */ onAcceptTerms={() => {
                        setValues((p) => ({ ...p, agreementAccepted: true }));
                        setErrors((p) => ({ ...p, agreementAccepted: undefined }));
                        setStepAlert('');
                      }}
                      title="Thông tin tài khoản & CCCD"
                      submitLabel="Tiếp tục: Thông tin nhà trọ"
                    />
                  </div>

                  {started && (
                    <div className="host-portal hob-step2-wrap" hidden={stage !== 1}>
                      <RegistrationForm
                        user={user}
                        onboarding
                        identityPreview={identityPreview}
                        lookup={onboardingApi.lookup}
                        submitRegistration={submit}
                        /* hiển thị phụ thuộc started · xét draftNoteKey · cập nhật qua setImages, setIdentityMeta, setSideStatus. E02522 → H02035. */ onSubmitted={received}
                        /* hiển thị phụ thuộc started · cập nhật qua setStage. E02523. */ onBack={() => {
                          setStage(0);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      />
                    </div>
                  )}
                </>
              )}
            </div>

            {showSidebarLayout && <HostOnboardingSidebar currentStage={activeWizardStage} />}
          </div>
        )}
      </main>

      {phoneOpen && (
        <HostPhoneVerificationModal
          user={user}
          preview={preview}
          /* hiển thị phụ thuộc phoneOpen · cập nhật qua setPhoneOpen. E02524. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setPhoneOpen(false)}
          /* hiển thị phụ thuộc phoneOpen · cập nhật qua setPhoneOpen. E02525. */ onVerified={async () => {
            if (!preview) await refreshUser();
            setPhoneOpen(false);
          }}
        />
      )}
    </DetailPrototypeShell>
  );
}
