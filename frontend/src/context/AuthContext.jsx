/*
 * Module Tài khoản và phân quyền · Web React.
 * Cung cấp trạng thái và thao tác dùng chung cho tài khoản và xác thực.
 * Phụ thuộc nội bộ gồm «LogoutConfirmation.jsx», «auth.js», «community-live.js», «logout-confirm.css».
 * Được tham chiếu từ «App.jsx», «AccommodationRecommendations.jsx», «CommunityPostFooter.jsx», «CommunityUI.jsx», «HostManagementShell.jsx», «HostPlans.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AuthProvider», «cancelLogout», «expire», «current», «acceptSession», «login», «loginWithGoogle».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * AuthContext.jsx · F00440 · docs/modules/M06.md. Khi effect chạy, đối chiếu A00022.
 */
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { authApi, clearToken, getToken, saveToken } from '../services/auth.js';
import LogoutConfirmation from '../components/LogoutConfirmation.jsx';
import { startCommunityRealtime } from '../services/community-live.js';
import '../styles/logout-confirm.css';

const AuthContext = createContext(null);
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!loading», «!token», «current()».
 * Nhận «{ children }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [loading, user?.userId, user?.role]», «useEffect []», «useEffect [reload]».
 * Điểm gọi chính gồm «useState», «startCommunityRealtime», «useRef», «window.addEventListener», «getToken», «finally».
 * Các lời gọi cập nhật gồm «setLoading», «setSessionError», «setUser».
 * Trả về cây giao diện cho React render.
 */
export function AuthProvider({ children }) {
  /* Trạng thái «user» được cập nhật qua «setUser» trong «AuthProvider». K02083 · Nơi đặt lại gồm expire, acceptSession, updateProfile. */
  const [user, setUser] = useState(null);
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «AuthProvider». K02084 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. Nơi đặt lại gồm expire, acceptSession, execute. */
  const [loading, setLoading] = useState(true);
  /* Hiệu ứng liên quan đến «startCommunityRealtime» khi phụ thuộc thay đổi, gồm «loading», «user.userId», «user.role». */
  useEffect(() => { if (!loading) return startCommunityRealtime(user?.userId); }, [loading, user?.userId, user?.role]);
  /* Trạng thái «sessionError» được cập nhật qua «setSessionError» trong «AuthProvider». K02086 · Nơi đặt lại gồm expire, acceptSession, execute. */
  const [sessionError, setSessionError] = useState('');
  /* Trạng thái «explicitLogout» được cập nhật qua «setExplicitLogout». K02087 · Nơi đặt lại gồm acceptSession, execute, endPasswordSession. */
  const [explicitLogout, setExplicitLogout] = useState(false);
  /* Trạng thái «passwordChanged» được cập nhật qua «setPasswordChanged». K02088 · Nơi đặt lại gồm acceptSession, endPasswordSession. */
  const [passwordChanged, setPasswordChanged] = useState(false);
  /* Trạng thái «reload» được cập nhật qua «setReload». K02089 · Nơi đặt lại gồm retry. */
  const [reload, setReload] = useState(0);
  /* Giữ «sessionVersion» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const sessionVersion = useRef(0);
  /* Giữ «logoutTask» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const logoutTask = useRef(null), confirmLogout = useRef(null);
  /* Giữ «logoutTrigger» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const logoutTrigger = useRef(null);
  /* Trạng thái «logoutOpen» được cập nhật qua «setLogoutOpen». K02094 · Nơi đặt lại gồm cancelLogout, execute. */
  const [logoutOpen,setLogoutOpen] = useState(false), [logoutBusy,setLogoutBusy] = useState(false);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «logoutTrigger.current?.isConnected».
   * Điểm gọi chính gồm «confirmLogout.current», «requestAnimationFrame», «logoutTrigger.current.focus».
   * Các lời gọi cập nhật gồm «setLogoutOpen», «setLogoutBusy».
   * Điểm gọi trong mã gồm «expire», «acceptSession», «endPasswordSession».
   * H01880 nhận thao tác từ E02322.
   */
  const cancelLogout = () => {
    confirmLogout.current?.(false);confirmLogout.current = null;setLogoutOpen(false);setLogoutBusy(false);
    requestAnimationFrame(()=>{if(logoutTrigger.current?.isConnected)logoutTrigger.current.focus({preventScroll:true});});
  };
  useEffect(() => () => {confirmLogout.current?.(false);}, []);
  /* Hiệu ứng liên quan đến «cancelLogout», «setUser», «setSessionError» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K02097 · Có nhánh dọn tài nguyên qua window.removeEventListener. */
  useEffect(() => {
    /*
     * Điểm gọi chính gồm «cancelLogout».
     * Các lời gọi cập nhật gồm «setUser», «setSessionError», «setLoading».
     */
    const expire = () => { cancelLogout();sessionVersion.current++; setUser(null); setSessionError(''); setLoading(false); };
    window.addEventListener('hlrcs:session-expired', expire);
    return () => window.removeEventListener('hlrcs:session-expired', expire);
  }, []);
  /* Hiệu ứng liên quan đến «getToken», «setLoading», «setSessionError» khi phụ thuộc thay đổi, gồm «reload». Hàm trả về phụ trách dọn dẹp. K02098 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00022. */
  useEffect(() => {
    const controller = new AbortController();
    const version = sessionVersion.current;
    const token = getToken();
    setLoading(true);
    setSessionError('');
    if (!token) { setUser(null); setLoading(false); return () => controller.abort(); }
    /*
     * Điểm gọi chính gồm «getToken».
     * Điểm gọi trong mã gồm «AuthProvider».
     * H01882 được tham chiếu từ AuthProvider.
     */
    const current = () => !controller.signal.aborted && version === sessionVersion.current && token === getToken();
    authApi.me(controller.signal).then(data => {if(current())setUser(data);}).catch(error => {
      if (!current()) return;
      if ([401, 403].includes(error.status)) { clearToken(); setUser(null); setLoading(false); }
      else setSessionError(error.message);
    }).finally(() => { if (current()) setLoading(false); });
    return () => controller.abort();
  }, [reload]);
  /*
   * Lưu phiên theo lựa chọn ghi nhớ rồi đồng bộ user, lỗi và trạng thái chờ để các màn hình dùng chung kết quả. Điểm gọi chính gồm «cancelLogout», «saveToken».
   * Nhận «data», «remember» từ bên gọi.
   * Các lời gọi cập nhật gồm «setUser», «setSessionError», «setLoading», «setExplicitLogout», «setPasswordChanged».
   * Điểm gọi trong mã gồm «login», «loginWithGoogle», «register».
   * H01883 được tham chiếu từ login, loginWithGoogle.
   */
  const acceptSession = (data, remember) => { cancelLogout();logoutTask.current = null;sessionVersion.current++; saveToken(data.accessToken, remember); setUser(data); setSessionError(''); setLoading(false); setExplicitLogout(false); setPasswordChanged(false); };
  /*
   * Đánh số yêu cầu theo phiên. Chỉ chấp nhận kết quả mới nhất để một phản hồi cũ không khôi phục phiên đã bị thay thế. Các điều kiện ảnh hưởng đến kết quả gồm «version===sessionVersion.current».
   * Nhận «values», «remember» từ bên gọi.
   * Điểm gọi chính gồm «authApi.login», «acceptSession».
   */
  const login = async (values, remember) => { const version=++sessionVersion.current; const data = await authApi.login(values); if(version===sessionVersion.current)acceptSession(data, remember); };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «version===sessionVersion.current».
   * Nhận «idToken», «remember» từ bên gọi.
   * Điểm gọi chính gồm «authApi.googleLogin», «acceptSession».
   */
  const loginWithGoogle = async (idToken, remember) => { const version=++sessionVersion.current; const data=await authApi.googleLogin(idToken); if(version===sessionVersion.current)acceptSession(data, remember); };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «version===sessionVersion.current».
   * Nhận «values» từ bên gọi.
   * Điểm gọi chính gồm «authApi.register», «acceptSession».
   */
  const register = async values => { const version=++sessionVersion.current; const data = await authApi.register(values); if(version===sessionVersion.current)acceptSession(data, false); };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «version === sessionVersion.current && getToken()».
   * Nhận «values» từ bên gọi.
   * Điểm gọi chính gồm «authApi.updateProfile», «getToken».
   * Các lời gọi cập nhật gồm «setUser».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  const updateProfile = async values => {
    const version = sessionVersion.current;
    const data = await authApi.updateProfile(values);
    if (version === sessionVersion.current && getToken()) setUser(data);
    return data;
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «version === sessionVersion.current && getToken()».
   * Điểm gọi chính gồm «authApi.me», «getToken».
   * Các lời gọi cập nhật gồm «setUser».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  const refreshUser = async () => {
    const version = sessionVersion.current;
    const data = await authApi.me();
    if (version === sessionVersion.current && getToken()) setUser(data);
    return data;
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «logoutTask.current», «logoutTask.current === task».
   * Điểm gọi chính gồm «finally», «execute».
   */
  const logout = () => {
    if (logoutTask.current) return logoutTask.current;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «user», «menuTrigger», «!confirmed || version !== sessionVersion.current».
     * Điểm gọi chính gồm «querySelector», «logoutTrigger.current.closest», «authApi.logout», «clearToken».
     * Các lời gọi cập nhật gồm «setUser», «setSessionError», «setLoading», «setExplicitLogout», «setLogoutOpen», «setLogoutBusy».
     * Xử lý lỗi qua «catch».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     * Điểm gọi trong mã gồm «logout».
     * H01890 được tham chiếu từ logout.
     */
    const execute = async () => {
      const version = sessionVersion.current;
      if (user) {
        logoutTrigger.current = document.activeElement;
        const menuTrigger = logoutTrigger.current?.closest('.host-user-menu-wrapper')?.querySelector('button[aria-haspopup]');
        if (menuTrigger) logoutTrigger.current = menuTrigger;
        const confirmed = await new Promise(resolve => {confirmLogout.current = resolve;setLogoutOpen(true);});
        if (!confirmed || version !== sessionVersion.current) return false;
      }
      sessionVersion.current++;
      const logoutVersion = sessionVersion.current;
      // Send the old token before clearing locally; late replies cannot clear a new login.
      const pending = authApi.logout();
      clearToken(); setUser(null); setSessionError(''); setLoading(false); setExplicitLogout(true);
      setLogoutOpen(false);setLogoutBusy(false);
      try { await pending; } catch { /* Local logout remains effective when the network is unavailable. */ }
      return logoutVersion === sessionVersion.current;
    };
    const task = execute().finally(() => {if (logoutTask.current === task) logoutTask.current = null;});
    logoutTask.current = task;
    return task;
  };
  /*
   * Điểm gọi chính gồm «cancelLogout», «clearToken».
   * Các lời gọi cập nhật gồm «setUser», «setSessionError», «setLoading», «setExplicitLogout», «setPasswordChanged».
   */
  const endPasswordSession = () => {
    cancelLogout(); sessionVersion.current++; clearToken(); setUser(null);
    setSessionError(''); setLoading(false); setExplicitLogout(true); setPasswordChanged(true);
  };
  return <AuthContext.Provider value={{ user, loading, sessionError, explicitLogout, passwordChanged, login, loginWithGoogle, register, updateProfile, refreshUser, logout, endPasswordSession, /* Xử lý «retry» trong phạm vi tài khoản và xác thực. Các lời gọi cập nhật gồm «setReload». */ retry: () => setReload(value => value + 1) }}>{children}
    {logoutOpen && <LogoutConfirmation busy={logoutBusy} /* hiển thị phụ thuộc logoutOpen · xét logoutTrigger.current?.isConnected · cập nhật qua setLogoutOpen, setLogoutBusy. E02322 → H01880. */ onCancel={cancelLogout} /* hiển thị phụ thuộc logoutOpen · cập nhật qua setLogoutBusy. E02323. */ onConfirm={()=>{setLogoutBusy(true);confirmLogout.current?.(true);confirmLogout.current=null;}}/>}
  </AuthContext.Provider>;
}
/* Điểm gọi chính gồm «useContext». H01893 được tham chiếu từ ScreenRoute, App. */
export const useAuth = () => useContext(AuthContext);
