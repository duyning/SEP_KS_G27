/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Màn hình hoặc route cho chủ trọ.
 * Phụ thuộc nội bộ gồm «HostPhoneVerificationModal.jsx», «PortalUI.jsx», «MotionUI.jsx», «AuthContext.jsx», «useRealtime.js», «BecomeHostPrototype.jsx», «screens.js».
 * Điểm đọc đầu tiên gồm «formatDate», «BecomeHostPage», «handler», «escape», «stepClass», «stepLabel», «validate».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BecomeHostPage.jsx · F00461 · docs/modules/M04.md. Các thao tác có thể đi qua A00102.
 */
import { MotionButton, AnimatePresence } from '../components/motion/MotionUI.jsx';
import { useEffect, useRef, useState } from 'react';
import useRealtime from '../hooks/useRealtime.js';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Heart, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { landingFor, roleLabels } from '../routing/screens.js';
import { Modal, useToast } from '../components/PortalUI.jsx';
import { hostApplicationApi } from '../services/host-applications.js';
import { getToken } from '../services/auth.js';
import BecomeHostPrototype from './BecomeHostPrototype.jsx';
import HostPhoneVerificationModal from '../components/HostPhoneVerificationModal.jsx';
import '../styles/home-prototype.css';
import '../styles/home-prototype-integration.css';
import '../styles/become-host-prototype.css';
import '../styles/become-host-integration.css';
import '../styles/become-host-refinement.css';
import '../styles/become-host-mobile.css';
let draft=null;

const emptyForm = {introduction:'',agreementAccepted:false};

const ids = {
  applicantCapacity: 'applicantCapacity',
  rentalExperience: 'rentalExperience',
  targetCommune: 'targetCommune',
  expectedScale: 'expectedScale',
  introduction: 'introduction',
  agreementAccepted: 'agreementCheck'
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value», «Number.isNaN(time.getTime())».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «time.getTime», «time.toLocaleDateString», «time.toLocaleTimeString».
 */
const formatDate = (value) => {
  if (!value) return '—';
  const time = new Date(value);
  if (Number.isNaN(time.getTime())) return '—';
  return (
    time.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
    ' · ' +
    time.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  );
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «draft?.userId===user.userId&&draft?.session===getToken()», «formDirty», «!controller.signal.aborted».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [values,identityImage,identityBackImage,editing,user.userId,formDirty]», «useEffect [revision, user?.userId]», «useEffect [application?.status, user?.role]».
 * Điểm gọi chính gồm «useAuth», «useNavigate», «useSearchParams», «params.get», «getToken», «useToast».
 * Các lời gọi cập nhật gồm «setLoading», «setLoadError», «setApplication», «setRevision».
 * Trả về cây giao diện cho React render.
 */
export default function BecomeHostPage() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [params]=useSearchParams();
  const preview=import.meta.env.DEV&&params.get('formPreview')==='1';
  const savedDraft=draft?.userId===user.userId&&draft?.session===getToken()?draft:null;
  const notify = useToast();

  /* Trạng thái «application» được cập nhật qua «setApplication» trong «BecomeHostPage». K02234 · Nơi đặt lại gồm submit. */
  const [application, setApplication] = useState(null);
  /* Trạng thái «values» được cập nhật qua «setValues». K02235 · Nơi đặt lại gồm submit, onChange, onClick. */
  const [values, setValues] = useState(()=>savedDraft?.values||emptyForm);
  /* Trạng thái «identityImage» được cập nhật qua «setIdentityImage». K02236 · Nơi đặt lại gồm submit. */
  const [identityImage,setIdentityImage]=useState(()=>savedDraft?.identityImage||'');
  /* Trạng thái «identityBackImage» được cập nhật qua «setIdentityBackImage». K02237 · Nơi đặt lại gồm submit. */
  const [identityBackImage,setIdentityBackImage]=useState(()=>savedDraft?.identityBackImage||'');
  /* Trạng thái «readingImage» được cập nhật qua «setReadingImage». K02238 · Nơi đặt lại gồm onIdentityFile. */
  const [readingImage,setReadingImage]=useState(false);
  /* Giữ «submitLock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const submitLock=useRef(false);
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «BecomeHostPage». K02240 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «loadError» được cập nhật qua «setLoadError» trong «BecomeHostPage». */
  const [loadError, setLoadError] = useState('');
  /* Trạng thái «alert» được cập nhật qua «setAlert». K02242 · Nơi đặt lại gồm validate, submit, onIdentityFile. */
  const [alert, setAlert] = useState('');
  /* Trạng thái «errors» được cập nhật qua «setErrors». K02243 · Nơi đặt lại gồm validate, submit, onIdentityFile. */
  const [errors, setErrors] = useState({});
  /* Trạng thái «busy» được cập nhật qua «setBusy». K02244 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm submit. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «editing» được cập nhật qua «setEditing». K02245 · Nơi đặt lại gồm submit, onClick. */
  const [editing, setEditing] = useState(()=>savedDraft?.editing||false);
  /* Trạng thái «modal» được cập nhật qua «setModal». K02246 · Nơi đặt lại gồm submit, onSubmit, onClick. */
  const [modal, setModal] = useState(null);
  /* Trạng thái «phoneOpen» được cập nhật qua «setPhoneOpen». K02247 · Nơi đặt lại gồm onVerifyPhone. */
  const [phoneOpen,setPhoneOpen]=useState(false);
  /* Trạng thái «revision» được cập nhật qua «setRevision» trong «BecomeHostPage». K02248 · Nơi đặt lại gồm onClick. */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «mobileOpen» được cập nhật qua «setMobileOpen». K02249 · Nơi đặt lại gồm escape, onClick. */
  const [mobileOpen, setMobileOpen] = useState(false);
  /* Trạng thái «announcementOpen» được cập nhật qua «setAnnouncementOpen». K02250 · Nơi đặt lại gồm onClick. */
  const [announcementOpen, setAnnouncementOpen] = useState(false);
  /* Trạng thái «progressOpen» được cập nhật qua «setProgressOpen». K02251 · Nơi đặt lại gồm onClick. */
  const [progressOpen, setProgressOpen] = useState(false);

  /* Giữ «refreshed» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const refreshed = useRef(false);
  const formDirty = Object.values(values).some(Boolean)||!!identityImage||!!identityBackImage;
  /* Hiệu ứng liên quan đến «getToken» khi phụ thuộc thay đổi, gồm «values», «identityImage», «identityBackImage», «editing», «user.userId», «formDirty». */
  useEffect(()=>{draft=formDirty?{userId:user.userId,session:getToken(),values,identityImage,identityBackImage,editing}:null;},[values,identityImage,identityBackImage,editing,user.userId,formDirty]);
  const missingContact = !user?.fullName?.trim() || !/^(0|\+84)[35789]\d{8}$/.test(user?.phoneNumber || '');

  /* Hiệu ứng liên quan đến «setLoading», «setLoadError», «finally» khi phụ thuộc thay đổi, gồm «revision», «user.userId». Hàm trả về phụ trách dọn dẹp. K02254 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError('');
    hostApplicationApi
      .current(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setApplication(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLoadError(
            error.status === 404
              ? 'Backend chưa có chức năng đăng ký làm chủ trọ. Vui lòng khởi động lại backend sau khi cập nhật code.'
              : error.message
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [revision, user?.userId]);

  useRealtime(()=>setRevision(value=>value+1),{types:['host.application.updated'],enabled:application?.status==='PENDING_REVIEW'});

  /* Hiệu ứng liên quan đến «catch», «refreshUser», «notify» khi phụ thuộc thay đổi, gồm «application.status», «user.role». */
  useEffect(() => {
    if (application?.status === 'APPROVED' && user?.role === 'USER' && !refreshed.current) {
      refreshed.current = true;
      refreshUser().catch(() => notify('Vui lòng đăng nhập lại để cập nhật quyền Chủ trọ.', 'error'));
    }
  }, [application?.status, user?.role]);

  /* Hiệu ứng liên quan đến «event.preventDefault», «window.addEventListener», «window.removeEventListener» khi phụ thuộc thay đổi, gồm «editing», «application», «formDirty». Hàm trả về phụ trách dọn dẹp. K02257 · Có nhánh dọn tài nguyên qua window.removeEventListener. */
  useEffect(() => {
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «editing || (!application && formDirty)».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «event.preventDefault».
     */
    const handler = (event) => {
      if (editing || (!application && formDirty)) {
        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [editing, application, formDirty]);

  const state = loading
    ? 'loading'
    : loadError
      ? 'error'
      : application?.status === 'APPROVED'
        ? 'approved'
        : ['ROOM_HOST', 'ADMIN'].includes(user?.role)
          ? 'already_host'
          : user?.role !== 'USER'
            ? 'error'
            : editing
              ? 'unregistered'
              : { PENDING_REVIEW: 'pending', NEEDS_CHANGES: 'needs_changes', REJECTED: 'rejected' }[
                  application?.status
                ] || 'unregistered';

  /* Hiệu ứng liên quan đến «setMobileOpen», «document.getElementById», «document.addEventListener» khi phụ thuộc thay đổi, gồm «mobileOpen». Hàm trả về phụ trách dọn dẹp. K02258 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!mobileOpen) return;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Escape'».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «focus», «document.getElementById».
     * Các lời gọi cập nhật gồm «setMobileOpen».
     */
    const escape = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        document.getElementById('mobileMenuBtn')?.focus();
      }
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [mobileOpen]);

  const roleLabel = roleLabels[user?.role] || 'Thành viên';

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «['approved', 'already_host'].includes(state)», «['pending', 'needs_changes', 'rejected'].includes(state)», «number < 3».
   * Nhận «number» từ bên gọi.
   * Điểm gọi chính gồm «includes».
   * Điểm gọi trong mã gồm «stepLabel».
   * H01980 được tham chiếu từ stepLabel.
   */
  function stepClass(number) {
    if (['approved', 'already_host'].includes(state)) return 'completed';
    if (['pending', 'needs_changes', 'rejected'].includes(state)) {
      if (number < 3) return 'completed';
      if (number === 3) {
        if (state === 'pending') return 'active';
        if (state === 'needs_changes') return 'warning';
        return 'rejected';
      }
      return '';
    }
    return number === 1 ? 'active' : '';
  }

  /*
   * Điểm gọi chính gồm «stepClass».
   * Nhận «number» từ bên gọi.
   */
  const stepLabel = (number) => ({ completed: '✓', warning: '!', rejected: '✕' })[stepClass(number)] || number;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!identityImage&&!application?.hasIdentityImage», «!identityBackImage&&!application?.hasIdentityBackImage», «values.introduction.length>1000».
   * Điểm gọi chính gồm «focus», «document.getElementById».
   * Các lời gọi cập nhật gồm «setErrors», «setAlert».
   * Điểm gọi trong mã gồm «submit», «onSubmit».
   * H01982 được tham chiếu từ submit, onSubmit.
   */
  function validate() {
    const next = {};
    if(!identityImage&&!application?.hasIdentityImage)next.identityImage='Vui lòng chọn ảnh mặt trước CCCD.';
    if(!identityBackImage&&!application?.hasIdentityBackImage)next.identityBackImage='Vui lòng chọn ảnh mặt sau CCCD.';
    if(values.introduction.length>1000)next.introduction='Ghi chú tối đa 1000 ký tự.';
    if (!values.agreementAccepted) {
      next.agreementAccepted = 'Bạn cần đồng ý với cam kết đối tác để gửi đơn đăng ký.';
    }
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(Object.keys(next)[0]==='identityImage'?'btnChooseIdentity':Object.keys(next)[0]==='identityBackImage'?'btnChooseIdentityBack':ids[Object.keys(next)[0]])?.focus();
      return false;
    }
    if (missingContact) {
      setAlert('Vui lòng cập nhật họ tên và số điện thoại tại Hồ sơ cá nhân.');
      return false;
    }
    return true;
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «submitLock.current || busy || readingImage || !validate()», «preview», «Object.keys(error.fields||{}).length».
   * Điểm gọi chính gồm «validate», «notify», «hostApplicationApi.submit», «values.introduction.trim», «scrollIntoView», «document.getElementById».
   * Các lời gọi cập nhật gồm «setModal», «setBusy», «setAlert», «setApplication», «setEditing», «setValues».
   * Xử lý lỗi qua «error».
   * H01983 nhận thao tác từ E02412.
   */
  async function submit() {
    if (submitLock.current || busy || readingImage || !validate()) return;
    if(preview){setModal(null);notify('Bản xem trước: không gửi hồ sơ thật.');return;}
    submitLock.current=true;
    setBusy(true);
    setAlert('');
    try {
      const result = await hostApplicationApi.submit({
        ...values,
        identityImage:identityImage||null,
        identityBackImage:identityBackImage||null,
        introduction: values.introduction.trim(),
        version: application?.version ?? null
      });
      setApplication(result);
      setEditing(false);
      setValues(emptyForm);setIdentityImage('');setIdentityBackImage('');draft=null;
      setModal(null);
      notify('Đã gửi đăng ký làm chủ trọ. Hồ sơ đang chờ xét duyệt.');
      document.getElementById('bhMainContent')?.scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
      setModal(null);
      setAlert(error.message);
      setErrors(Object.keys(error.fields||{}).length?error.fields:(/ảnh|Ảnh/.test(error.message||'')?{identityImage:error.message}:{}));
    } finally {
      setBusy(false);submitLock.current=false;
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «side==='back'», «!file||busy||readingImage», «!['image/jpeg','image/png'].includes(file.type)||file.size>5*1024*1024».
   * Nhận «file» · tệp, «side='front'» từ bên gọi.
   * Điểm gọi chính gồm «includes».
   * Các lời gọi cập nhật gồm «setErrors», «setReadingImage», «setAlert».
   * Xử lý lỗi qua «error».
   */
  async function onIdentityFile(file,side='front'){
    const field=side==='back'?'identityBackImage':'identityImage';
    if(!file||busy||readingImage)return;
    if(!['image/jpeg','image/png'].includes(file.type)||file.size>5*1024*1024){setErrors(previous=>({...previous,[field]:'Chọn ảnh JPG hoặc PNG, tối đa 5 MB.'}));return;}
    setReadingImage(true);setAlert('');
    try{
      const url=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Không thể đọc ảnh. Vui lòng chọn lại.'));reader.readAsDataURL(file);});
      await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>image.naturalWidth*image.naturalHeight<=20000000?resolve():reject(Error('Ảnh tối đa 20 megapixel.'));image.onerror=()=>reject(Error('Không đọc được nội dung ảnh. Chọn ảnh JPG/PNG hợp lệ.'));image.src=url;});
      (side==='back'?setIdentityBackImage:setIdentityImage)(url);setErrors(previous=>({...previous,[field]:undefined}));
    }catch(error){setErrors(previous=>({...previous,[field]:error.message}));}finally{setReadingImage(false);}
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!Object.hasOwn(emptyForm, name)», «type === 'checkbox'».
   * Nhận «event» · sự kiện từ bên gọi.
   * Các lời gọi cập nhật gồm «setValues», «setErrors», «setAlert».
   */
  function onChange(event) {
    const { name, value, checked, type } = event.target;
    if (!Object.hasOwn(emptyForm, name)) return;
    setValues((previous) => ({ ...previous, [name]: type === 'checkbox' ? checked : value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
    setAlert('');
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «event.target.id === 'becomeHostForm'», «!busy && !readingImage && validate()».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «validate».
   * Các lời gọi cập nhật gồm «setModal».
   */
  function onSubmit(event) {
    if (event.target.id === 'becomeHostForm') {
      /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
      event.preventDefault();
      if (!busy && !readingImage && validate()) setModal('submit');
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «event.target.closest('#mobileMenuBtn')», «event.target.closest('#becomeHostInfoToggle')», «event.target.closest('.bm-menu-dismiss')».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.target.closest», «navigate».
   * Các lời gọi cập nhật gồm «setMobileOpen», «setAnnouncementOpen», «setProgressOpen», «setRevision», «setModal», «setValues».
   */
  function onClick(event) {
    if (event.target.closest('#mobileMenuBtn')) {
      setMobileOpen((value) => !value);
      setAnnouncementOpen(false);
    }
    if (event.target.closest('#becomeHostInfoToggle')) {
      setAnnouncementOpen((value) => !value);
      setMobileOpen(false);
    }
    if (event.target.closest('.bm-menu-dismiss')) setMobileOpen(false);
    if (event.target.closest('#becomeHostProgressToggle')) setProgressOpen((value) => !value);
    if (event.target.closest('.nav-menu a')) setMobileOpen(false);
    if (event.target.closest('#btnRetryError')) setRevision((value) => value + 1);
    if (event.target.closest('#btnCancelForm')) {
      if (formDirty) setModal('cancel');
      else navigate('/profile');
    }
    if (event.target.closest('#btnStartSupplement,#btnResubmitAfterReject') && application?.allowResubmit) {
      setValues({
        applicantCapacity: application.applicantCapacity || '',
        rentalExperience: application.rentalExperience || '',
        targetCommune: application.targetCommune,
        expectedScale: application.expectedScale,
        introduction: application.introduction,
        agreementAccepted: false
      });
      setEditing(true);
      setAlert('');
      setErrors({});
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «(await logout()) === false».
   * Điểm gọi chính gồm «logout», «navigate».
   * Xử lý lỗi qua «catch».
   * H01988 nhận thao tác từ E02407.
   */
  async function signOut() {
    if (busy) return;
    try {
      if ((await logout()) === false) return;
      navigate('/login', { replace: true });
    } catch {
      navigate('/login', { replace: true });
    }
  }

  const account = (
    <>
      <Link /* «Phòng yêu thích» · Đích «/favorites». E02404. */ to="/favorites" className="btn-wishlist-top" aria-label="Phòng yêu thích">
        <Heart size={18} />
        <span className="wishlist-count">0</span>
      </Link>
      {user.role !== 'USER' && (
        <Link /* Đích theo to · hiển thị phụ thuộc user.role !== 'USER'. E02405 → H02612. */ to={user.role==='ROOM_HOST'?'/host/property':landingFor(user)} className="btn-primary-sm">
          {user.role==='ROOM_HOST'?'Nhà trọ của tôi':'Bảng điều khiển'}
        </Link>
      )}
      <div className="user-nav-pill">
        <Link /* Đích «/profile». E02406. */ to="/profile" className="user-nav-profile-link">
          <div className="user-nav-avatar">
            {user.avatar ? <img src={user.avatar} alt="Ảnh đại diện" /> : (user.fullName || 'U').charAt(0)}
          </div>
          <div className="user-nav-meta">
            <span className="user-nav-name">{user.fullName}</span>
            <span className="user-nav-role">{roleLabel}</span>
          </div>
        </Link>
        <MotionButton className="user-nav-logout" aria-label="Đăng xuất" /* «Đăng xuất» · xét busy. E02407 → H01988. */ onClick={signOut}>
          <LogOut size={15} />
        </MotionButton>
      </div>
    </>
  );

  return (
    <>
      <BecomeHostPrototype
        {...{
          user,
          roleLabel,
          application,
          values,
          errors,
          state,
          busy:busy||readingImage,
          identityImage,identityBackImage,onIdentityFile,/* Các điều kiện ảnh hưởng đến kết quả gồm «side==='back'». Nhận «side='front'» từ bên gọi. Các lời gọi cập nhật gồm «setErrors». */ onRemoveIdentity:(side='front')=>{(side==='back'?setIdentityBackImage:setIdentityImage)('');setErrors(previous=>({...previous,[side==='back'?'identityBackImage':'identityImage']:undefined}));},preview,/* Xử lý thao tác «onVerifyPhone» trong phạm vi điện thoại. Các lời gọi cập nhật gồm «setPhoneOpen». */ onVerifyPhone:()=>setPhoneOpen(true),
          mobileOpen,
          announcementOpen,
          progressOpen,
          setProgressOpen,
          account,
          missingContact,
          formatDate,
          stepClass,
          stepLabel,
          onClick,
          onSubmit,
          onChange,
          notify
        }}
        alert={loadError || alert || (user.role === 'STAFF' ? 'Tài khoản nhân viên không cần đăng ký quyền Chủ trọ.' : '')}
      />
      <AnimatePresence>
        {phoneOpen&&<HostPhoneVerificationModal user={user} preview={preview} /* hiển thị phụ thuộc phoneOpen · cập nhật qua setPhoneOpen. E02408. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={()=>setPhoneOpen(false)} /* hiển thị phụ thuộc phoneOpen · cập nhật qua setPhoneOpen. E02409. */ onVerified={async()=>{await refreshUser();setPhoneOpen(false);notify('Đã xác minh số điện thoại. Bạn có thể tiếp tục hoàn thiện đơn chủ trọ.','success');}}/>}
        {modal && (
          <Modal
            className="bh-confirm-modal"
            title={modal === 'submit' ? 'Xác nhận gửi hồ sơ đăng ký làm Chủ trọ?' : 'Hủy bỏ nội dung đang nhập?'}
            /* hiển thị phụ thuộc modal · cập nhật qua setModal. E02410. */ onClose={() => {
              if (!busy) setModal(null);
            }}
          >
            {modal === 'submit' ? (
              <>
                <p>
                  Hồ sơ xin cấp quyền sẽ được chuyển sang trạng thái <strong>“Đang chờ xét duyệt”</strong> để đội ngũ
                  Staff NestHub thẩm định.
                </p>
                <aside>
                  <strong>Lưu ý:</strong> Đơn đăng ký này là thủ tục xin cấp quyền sử dụng chức năng Chủ trọ. Sau khi
                  được duyệt, bạn sẽ tạo hồ sơ cơ sở nhà trọ và danh sách phòng sau tại Host Portal.
                </aside>
                <footer>
                  <MotionButton className="p-button" disabled={busy} /* «Xem lại hồ sơ» · khóa khi busy · hiển thị phụ thuộc nhánh của modal === 'submit' · cập nhật qua setModal. E02411. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setModal(null)}>
                    Xem lại hồ sơ
                  </MotionButton>
                  <MotionButton className="p-button primary" disabled={busy} /* khóa khi busy · hiển thị phụ thuộc nhánh của modal === 'submit' · xét submitLock.current || busy || readingImage || !validate() · có thể gọi POST /api/host-applications · cập nhật qua setModal, setBusy, setAlert. E02412 → H01983. Đích có thể có A00102. */ onClick={submit}>
                    {busy ? 'Đang gửi...' : 'Đồng ý gửi hồ sơ'}
                  </MotionButton>
                </footer>
              </>
            ) : (
              <>
                <p>
                  Bạn đang có một số thông tin đã điền trong đơn đăng ký. Nếu rời khỏi trang lúc này, các nội dung chưa
                  gửi sẽ bị hủy bỏ.
                </p>
                <footer>
                  <MotionButton className="p-button" /* «Ở lại tiếp tục điền» · hiển thị phụ thuộc nhánh của modal === 'submit' · cập nhật qua setModal. E02413. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setModal(null)}>
                    Ở lại tiếp tục điền
                  </MotionButton>
                  <MotionButton
                    className="p-button danger"
                    /* «Đồng ý rời đi» · hiển thị phụ thuộc nhánh của modal === 'submit' · cập nhật qua setValues. E02414. */ onClick={() => {
                      setValues(emptyForm);
                      navigate('/profile');
                    }}
                  >
                    Đồng ý rời đi
                  </MotionButton>
                </footer>
              </>
            )}
          </Modal>
        )}
      </AnimatePresence>
    </>
  );
}
