/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Màn hình hoặc route cho chủ trọ · nhà trọ.
 * Phụ thuộc nội bộ gồm «HostPlans.jsx», «PortalUI.jsx», «MotionUI.jsx», «PropertyApplicationStatusPage.jsx», «RegistrationWizard.jsx», «brand.js», «AuthContext.jsx».
 * Được tham chiếu từ «HostOnboardingPage.jsx», «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RegistrationForm», «parseRegistrationId», «HostPropertyCreatePage», «recheck», «handleSubmitted», «handleSelectApplication», «handleRegisterAnother».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostPropertyCreatePage.jsx · F00485 · docs/modules/M05.md. Mở qua /host/property/new. ROOM_HOST, ADMIN.
 */
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { MotionButton } from '../../components/motion/MotionUI.jsx';
import { StateView } from '../../components/PortalUI.jsx';
import { hostApi } from '../../services/host.js';
import { BRAND } from '../../config/brand.js';
import RegistrationWizard from '../../components/property-registration/RegistrationWizard.jsx';
import PropertyApplicationStatusPage from '../../components/property-application/PropertyApplicationStatusPage.jsx';
import { useHostPlan } from '../../components/HostPlans.jsx';
import '../../styles/host-empty-state.css';

/*
 * Trả về cây giao diện cho React render.
 * Nhận «props» từ bên gọi.
 */
export function RegistrationForm(props) {
  return <RegistrationWizard {...props} />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!raw || !/^\d+$/.test(String(raw).trim())», «Number.isSafeInteger(num) && num >= 1».
 * Nhận «raw» từ bên gọi.
 * Điểm gọi chính gồm «test», «trim», «String», «Number».
 * Điểm gọi trong mã gồm «HostPropertyCreatePage».
 * H02145 được tham chiếu từ HostPropertyCreatePage.
 */
function parseRegistrationId(raw) {
  if (!raw || !/^\d+$/.test(String(raw).trim())) return null;
  const num = Number(raw);
  return Number.isSafeInteger(num) && num >= 1 ? num : null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «showingStatus», «previous.userId === user?.userId», «!controller.signal.aborted».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [user?.userId]», «useEffect []», «useEffect [user?.userId, revision, showingStatus]».
 * Điểm gọi chính gồm «useAuth», «useHostPlan», «hostPlan.remaining», «useSearchParams», «useState», «parseRegistrationId».
 * Các lời gọi cập nhật gồm «setSubmittedApp», «setAccess».
 * Trả về cây giao diện cho React render.
 */
export default function HostPropertyCreatePage() {
  const { user } = useAuth();
  const hostPlan = useHostPlan();
  const propertyQuotaReached = hostPlan?.remaining('properties') === 0;
  const [params, setParams] = useSearchParams();
  /* Trạng thái «access» được cập nhật qua «setAccess» trong «HostPropertyCreatePage». */
  const [access, setAccess] = useState({ userId: null, loading: true, data: null, error: '' });
  /* Trạng thái «revision» được cập nhật qua «setRevision». K02527 · Nơi đặt lại gồm recheck. */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «submittedApp» được cập nhật qua «setSubmittedApp» trong «HostPropertyCreatePage». K02528 · Nơi đặt lại gồm handleSubmitted, handleRegisterAnother. */
  const [submittedApp, setSubmittedApp] = useState(null);
  /* Trạng thái «wizardInstance» được cập nhật qua «setWizardInstance». K02529 · Nơi đặt lại gồm handleRegisterAnother. */
  const [wizardInstance, setWizardInstance] = useState(0);

  const requestedRegistrationId = parseRegistrationId(params.get('registrationId'));
  const viewStatus = params.get('view') === 'status';
  const showingStatus = Boolean(submittedApp || requestedRegistrationId || viewStatus);

  /* Hiệu ứng liên quan đến «setSubmittedApp» khi phụ thuộc thay đổi, gồm «user.userId». */
  useEffect(() => {
    setSubmittedApp(null);
  }, [user?.userId]);

  /* Hiệu ứng liên quan đến «setRevision», «window.addEventListener», «document.addEventListener» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K02531 · Có nhánh dọn tài nguyên qua window.removeEventListener, document.removeEventListener. */
  useEffect(() => {
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «document.visibilityState === 'visible'».
     * Các lời gọi cập nhật gồm «setRevision».
     */
    const recheck = () => {
      if (document.visibilityState === 'visible') setRevision((value) => value + 1);
    };
    window.addEventListener('focus', recheck);
    document.addEventListener('visibilitychange', recheck);
    return () => {
      window.removeEventListener('focus', recheck);
      document.removeEventListener('visibilitychange', recheck);
    };
  }, []);

  /* Hiệu ứng liên quan đến «setAccess», «catch», «then» khi phụ thuộc thay đổi, gồm «user.userId», «revision», «showingStatus». Hàm trả về phụ trách dọn dẹp. K02532 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (showingStatus) return undefined;
    const controller = new AbortController();
    // Rechecking after a file picker closes must not unmount the in-progress form.
    setAccess((previous) =>
      previous.userId === user?.userId
        ? { ...previous, loading: true }
        : { userId: user?.userId, loading: true, data: null, error: '' }
    );
    hostApi
      .registrationEligibility(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setAccess({ userId: user?.userId, loading: false, data, error: '' });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setAccess((previous) => ({ ...previous, loading: false, error: error.message }));
        }
      });
    return () => controller.abort();
  }, [user?.userId, revision, showingStatus]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «record?.registrationId != null».
   * Nhận «record» từ bên gọi.
   * Điểm gọi chính gồm «hostPlan.reload», «next.delete», «next.set», «String», «window.scrollTo».
   * Các lời gọi cập nhật gồm «setSubmittedApp», «setParams».
   * H02148 nhận thao tác từ E02740.
   */
  function handleSubmitted(record) {
    void hostPlan?.reload();
    setSubmittedApp(record);
    const next = new URLSearchParams(params);
    next.delete('mode');
    next.delete('view');
    if (record?.registrationId != null) {
      next.set('registrationId', String(record.registrationId));
    } else {
      next.set('view', 'status');
    }
    setParams(next, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /*
   * Điểm gọi chính gồm «next.delete», «next.set», «String».
   * Nhận «id» · định danh từ bên gọi.
   * Các lời gọi cập nhật gồm «setParams».
   * H02149 nhận thao tác từ E02734.
   */
  function handleSelectApplication(id) {
    const next = new URLSearchParams(params);
    next.delete('mode');
    next.delete('view');
    next.set('registrationId', String(id));
    setParams(next, { replace: true });
  }

  /*
   * Điểm gọi chính gồm «next.delete», «window.scrollTo».
   * Các lời gọi cập nhật gồm «setSubmittedApp», «setWizardInstance», «setParams».
   * H02150 nhận thao tác từ E02735.
   */
  function handleRegisterAnother() {
    setSubmittedApp(null);
    setWizardInstance((v) => v + 1);
    const next = new URLSearchParams(params);
    next.delete('registrationId');
    next.delete('view');
    next.delete('mode');
    setParams(next, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (showingStatus) {
    return (
      <PropertyApplicationStatusPage
        initialApplication={submittedApp}
        requestedRegistrationId={requestedRegistrationId}
        /* cập nhật qua setParams. E02734 → H02149. */ onSelectApplication={handleSelectApplication}
        /* cập nhật qua setSubmittedApp, setWizardInstance, setParams. E02735 → H02150. */ onRegisterAnother={handleRegisterAnother}
      />
    );
  }

  if (access.userId !== user?.userId || (access.loading && !access.data)) {
    return <StateView kind="loading" />;
  }
  if (access.error && !access.data) {
    return (
      <StateView kind="error" message={access.error}>
        <MotionButton className="p-button" /* «Thử lại» · cập nhật qua setRevision. E02736. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRevision((value) => value + 1)}>
          Thử lại
        </MotionButton>
      </StateView>
    );
  }
  if (!access.data.canRegister) {
    return (
      <StateView
        kind="error"
        message={access.data.reason === 'PLAN_LIMIT'
          ? 'Đã đạt hạn mức nhà trọ của gói hiện tại.'
          : 'Tài khoản hiện chưa đủ điều kiện đăng ký thêm nhà trọ.'}
      >
        <Link className="p-button" /* «Nhà trọ của tôi» · Đích «/host/property». E02737. */ to="/host/property">Nhà trọ của tôi</Link>
        {access.data.reason === 'PLAN_LIMIT' && <Link className="p-button" /* «Xem gói sử dụng» · Đích «/host/plan» · hiển thị phụ thuộc access.data.reason === 'PLAN_LIMIT'. E02738. */ to="/host/plan">Xem gói sử dụng</Link>}
      </StateView>
    );
  }

  return (
    <div style={{ padding: '4px 0 28px' }}>
      <header style={{ maxWidth: 1240, margin: '0 auto 18px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            width: 'fit-content',
            padding: '4px 11px',
            borderRadius: 999,
            background: '#f0fdfa',
            border: '1px solid #99f6e4',
            color: '#0f766e',
            fontSize: '0.76rem',
            fontWeight: 700
          }}
        >
          <ShieldCheck size={14} aria-hidden="true" />
          Đối tác {BRAND.name}
        </span>
        <h2 style={{ margin: 0, fontSize: '1.65rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
          Đăng ký cơ sở nhà trọ mới
        </h2>
        <p style={{ margin: 0, fontSize: '0.9rem', color: '#475569' }}>
          Hoàn tất 6 bước thông tin nhà trọ, hình ảnh và giấy tờ pháp lý để nhân viên {BRAND.name} thẩm định và mở hiển thị.
        </p>
      </header>

      {access.error && (
        <p className="registration-submit-error" role="alert" style={{ maxWidth: 1240, margin: '0 auto 16px' }}>
          Không thể kiểm tra lại quyền đăng ký: {access.error} Thông tin đang nhập được giữ nguyên.{' '}
          <MotionButton type="button" className="p-button" /* «Thử lại» · hiển thị phụ thuộc access.error · cập nhật qua setRevision. E02739. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRevision((value) => value + 1)}>
            Thử lại
          </MotionButton>
        </p>
      )}
      {propertyQuotaReached && (
        <p className="registration-submit-error" role="status">
          Đã đạt hạn mức nhà trọ của gói hiện tại. Thông tin đang nhập được giữ nguyên.
        </p>
      )}

      <RegistrationWizard
        key={`${user?.userId || 'guest'}-${wizardInstance}`}
        user={user}
        accessBlocked={Boolean(access.error) || propertyQuotaReached}
        identityApplicationId={access.data.identityApplicationId}
        hasIdentityBackImage={access.data.hasIdentityBackImage}
        /* xét record?.registrationId != null · cập nhật qua setSubmittedApp, setParams. E02740 → H02148. */ onSubmitted={handleSubmitted}
      />
    </div>
  );
}
